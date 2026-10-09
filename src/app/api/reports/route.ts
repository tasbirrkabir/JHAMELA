// POST /api/reports — anonymous report submission (API_CONTRACT.md §3, MODERATION.md)
// Pipeline: parse -> validate existence -> bounds -> bot verify -> rate limit -> duplicate -> risk -> persist.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { reportSubmissionSchema } from "@/lib/validation";
import { assessRisk, dedupHash, textSimilarity } from "@/lib/moderation";
import {
  reportRateLimit, parseBotToken, verifyProofOfWork,
} from "@/lib/anti-abuse";
import { getClientIp, errorResponse, json, toReportDTO } from "@/lib/server-utils";
import { sendTelegramReportNotification } from "@/lib/telegram";
import { matchClusterForReport, recalculateCluster } from "@/lib/clustering";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("BAD_REQUEST", "Invalid JSON body.");
  }

  const parsed = reportSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed.error.flatten().fieldErrors)) {
      if (Array.isArray(v)) fields[k] = v[0] ?? "invalid";
    }
    return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", fields);
  }
  const data = parsed.data;

  // Honeypot: must be empty
  if (data.honeypot && data.honeypot.length > 0) {
    return errorResponse("BOT_DETECTED", "Bot verification failed.", undefined, 422);
  }

  // Bot proof-of-work verification
  const parsedToken = parseBotToken(data.botToken);
  if (!parsedToken || !verifyProofOfWork(parsedToken.challengeId, parsedToken.nonce)) {
    return errorResponse("BOT_VERIFICATION_FAILED", "Bot verification failed.", undefined, 422);
  }

  const ip = getClientIp(req);
  const rl = reportRateLimit(ip);
  if (!rl.allowed) {
    return errorResponse("RATE_LIMITED", "Too many submissions. Please try again later.", undefined, 429);
  }

  // Validate service + location existence (only when canonical mode used)
  let service: { id: string; nameBn: string; nameEn: string } | null = null;
  let location: { id: string; divisionBn: string; districtBn: string; cityArea: string | null } | null = null;
  let upazila: {
    id: string;
    nameBn: string;
    nameEn: string;
    district: {
      nameBn: string;
      nameEn: string;
      division: {
        nameBn: string;
        nameEn: string;
      };
    };
  } | null = null;

  if (data.serviceType === "canonical" && data.serviceId) {
    const found = await db.service.findUnique({
      where: { id: data.serviceId },
      select: { id: true, nameBn: true, nameEn: true },
    });
    if (!found) return errorResponse("NOT_FOUND", "Service not found.", { serviceId: "invalid" }, 404);
    service = found;
  }
  if (data.locationType === "canonical" && data.locationId) {
    const found = await db.location.findUnique({
      where: { id: data.locationId },
      select: { id: true, divisionBn: true, districtBn: true, cityArea: true },
    });
    if (!found) return errorResponse("NOT_FOUND", "Location not found.", { locationId: "invalid" }, 404);
    location = found;
  }
  if (data.locationType === "canonical" && data.upazilaId) {
    const found = await db.upazila.findUnique({
      where: { id: data.upazilaId },
      select: {
        id: true,
        nameBn: true,
        nameEn: true,
        district: {
          select: {
            nameBn: true,
            nameEn: true,
            division: {
              select: {
                nameBn: true,
                nameEn: true,
              },
            },
          },
        },
      },
    });
    if (!found) return errorResponse("NOT_FOUND", "Upazila not found.", { upazilaId: "invalid" }, 404);
    upazila = found;
  }

  // Idempotency: if same key already used, return existing status
  if (data.idempotencyKey) {
    const existing = await db.report.findFirst({
      where: { idempotencyKey: data.idempotencyKey },
      select: { id: true, moderationStatus: true },
    });
    if (existing) {
      return json({ id: existing.id, status: existing.moderationStatus, message: "already_submitted" });
    }
  }

  // Duplicate / near-duplicate detection (MODERATION.md §5)
  const hash = dedupHash({
    serviceId: data.serviceType === "canonical" ? (data.serviceId ?? "") : `other:${(data.serviceText ?? "").toLowerCase()}`,
    locationId: data.locationType === "canonical"
      ? (data.upazilaId ?? data.locationId ?? "")
      : `other:${(data.locationText ?? "").toLowerCase()}`,
    totalCost: data.totalCost ?? null,
    timeTakenDays: data.timeTakenDays ?? null,
    visitCount: data.visitCount ?? null,
    intermediaryStatus: data.intermediaryStatus,
    hassleRating: data.hassleRating,
    experienceText: data.experienceText ?? null,
  });

  const recentWindow = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentSimilar = await db.report.findMany({
    where: { dedupHash: hash, submittedAt: { gte: recentWindow } },
    take: 5,
    select: { id: true, experienceText: true },
  });

  let isDuplicate = recentSimilar.length > 0;
  // Also check text similarity if there is free text
  if (!isDuplicate && data.experienceText && data.experienceText.length > 30) {
    const recentText = await db.report.findMany({
      where: { serviceId: data.serviceType === "canonical" ? data.serviceId : undefined, submittedAt: { gte: recentWindow } },
      take: 20,
      select: { experienceText: true },
    });
    for (const r of recentText) {
      if (r.experienceText && textSimilarity(r.experienceText, data.experienceText) > 0.85) {
        isDuplicate = true;
        break;
      }
    }
  }

  // Risk assessment + content redaction (also redact manual service/location text)
  const risk = assessRisk({
    experienceText: data.experienceText ?? null,
    totalCost: data.totalCost ?? null,
    extraCost: data.extraCost ?? null,
    intermediaryFee: data.intermediaryFee ?? null,
    timeTakenDays: data.timeTakenDays ?? null,
    visitCount: data.visitCount ?? null,
  });

  // Redact manual service/location text through the same PII pipeline
  const serviceTextRisk = data.serviceType === "other" && data.serviceText
    ? assessRisk({ experienceText: data.serviceText, totalCost: null, extraCost: null, intermediaryFee: null, timeTakenDays: null, visitCount: null })
    : null;
  const locationTextRisk = data.locationType === "other" && data.locationText
    ? assessRisk({ experienceText: data.locationText, totalCost: null, extraCost: null, intermediaryFee: null, timeTakenDays: null, visitCount: null })
    : null;

  // Initial moderation state (DATA_MODEL.md §3: pending | needs_review | rejected)
  let initialStatus: "pending" | "needs_review" = "pending";
  if (isDuplicate) {
    initialStatus = "needs_review";
  } else if (risk.initialModerationStatus === "needs_review") {
    initialStatus = "needs_review";
  } else if (serviceTextRisk && serviceTextRisk.riskScore >= 25) {
    initialStatus = "needs_review";
  } else if (locationTextRisk && locationTextRisk.riskScore >= 25) {
    initialStatus = "needs_review";
  }

  // Auto-match against active issue clusters
  const matchedClusterId = await matchClusterForReport(
    risk.redactedText || data.experienceText || "",
    service?.nameBn || data.serviceText || "",
    data.problemType || ""
  );

  // Persist report
  const report = await db.report.create({
    data: {
      serviceId: data.serviceType === "canonical" ? data.serviceId : null,
      locationId: data.locationType === "canonical" ? data.locationId ?? null : null,
      upazilaId: data.locationType === "canonical" ? (upazila?.id ?? null) : null,
      clusterId: matchedClusterId,
      problemType: data.problemType ?? null,
      reportType: data.reportType || "service",
      extortionCategory: data.extortionCategory ?? null,
      amountDemanded: data.amountDemanded ?? null,
      amountPaid: data.amountPaid ?? null,
      incidentDate: data.incidentDate ?? null,
      serviceType: data.serviceType,
      serviceText: data.serviceType === "other" ? (serviceTextRisk?.redactedText ?? data.serviceText) : null,
      locationType: data.locationType,
      locationText: data.locationType === "other" ? (locationTextRisk?.redactedText ?? data.locationText) : null,
      totalCost: data.totalCost ?? (data.amountPaid ?? null),
      extraCost: data.extraCost ?? null,
      timeTakenDays: data.timeTakenDays ?? null,
      visitCount: data.visitCount ?? null,
      intermediaryStatus: data.intermediaryStatus,
      intermediaryFee: data.intermediaryFee ?? null,
      intermediaryReason: data.intermediaryReason ?? null,
      selfServicePossible: data.selfServicePossible ?? null,
      hassleRating: data.hassleRating,
      // store already-redacted text (PII removed server-side)
      experienceText: risk.redactedText,
      // Optional user-submitted link — only stored if user explicitly entered one.
      // NEVER inherited from service metadata. Run through risk pipeline for PII.
      userLink: data.userLink ?? null,
      evidenceAttached: !!data.evidenceObjectKey || !!data.evidenceAttached,
      evidenceObjectKey: data.evidenceObjectKey ?? null,
      moderationStatus: initialStatus,
      riskScore: risk.riskScore,
      riskFlags: JSON.stringify(risk.flags),
      dedupHash: hash,
      clientIpHash: ip,
      idempotencyKey: data.idempotencyKey,
    },
  });

  if (matchedClusterId) {
    recalculateCluster(matchedClusterId).catch(() => {});
  }

  // Audit event (append-only ModerationEvent — initial state)
  await db.moderationEvent.create({
    data: {
      reportId: report.id,
      actorId: "system",
      fromStatus: "(none)",
      toStatus: initialStatus,
      reasonCode: isDuplicate ? "duplicate_signal" : (risk.flags.length > 0 ? "risk_signals" : "initial"),
      note: isDuplicate ? "duplicate/near-duplicate signal" : (risk.flags.length > 0 ? `flags: ${risk.flags.join(",")}` : "anonymous submission"),
    },
  });

  // Resolve human-readable service and location names for admin alert
  let locationName = "অন্যান্য / অনুল্লেখিত";
  if (data.locationType === "canonical") {
    if (upazila) {
      locationName = `${upazila.district.division.nameBn} → ${upazila.district.nameBn} → ${upazila.nameBn}`;
    } else if (location) {
      locationName = `${location.divisionBn} → ${location.districtBn}${location.cityArea ? ` → ${location.cityArea}` : ""}`;
    }
  } else if (data.locationText) {
    locationName = locationTextRisk?.redactedText || data.locationText;
  }

  const serviceName = (data.serviceType === "canonical" && service)
    ? service.nameBn
    : (serviceTextRisk?.redactedText || data.serviceText || "অন্যান্য সেবা");

  // Send Telegram admin notification (best-effort, failure will NEVER affect user report submission)
  sendTelegramReportNotification({
    reportId: report.id,
    serviceName,
    locationName,
    totalCost: report.totalCost,
    timeTakenDays: report.timeTakenDays,
    visitCount: report.visitCount,
    intermediaryStatus: report.intermediaryStatus,
    hassleRating: report.hassleRating,
    experienceText: report.experienceText,
    moderationStatus: initialStatus,
    isDuplicate,
    riskFlags: risk.flags,
    userLink: report.userLink,
  }).catch(() => {
    // Failsafe catch so any unexpected error is safely absorbed
    console.error("[Telegram Notification] Background dispatch error");
  });

  return json({
    id: report.id,
    status: initialStatus,
    message: initialStatus === "needs_review" ? "received_for_review" : "received",
  });
}

// GET /api/reports — returns public approved reports feed
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 20)));
  const serviceSlug = url.searchParams.get("serviceSlug");
  const clusterSlug = url.searchParams.get("clusterSlug");
  const problemType = url.searchParams.get("problemType");
  const divisionId = url.searchParams.get("divisionId");

  const whereClause: any = {
    moderationStatus: "approved",
  };

  if (serviceSlug) {
    whereClause.service = { slug: serviceSlug };
  }
  if (clusterSlug) {
    whereClause.cluster = { slug: clusterSlug };
  }
  if (problemType) {
    whereClause.problemType = problemType;
  }
  if (divisionId) {
    whereClause.upazila = {
      district: {
        divisionId,
      },
    };
  }

  const [reports, totalCount] = await Promise.all([
    db.report.findMany({
      where: whereClause,
      include: {
        service: true,
        location: true,
        upazila: {
          include: {
            district: {
              include: {
                division: true,
              },
            },
          },
        },
        cluster: true,
      },
      orderBy: { submittedAt: "desc" },
      take: limit,
    }),
    db.report.count({ where: whereClause }),
  ]);

  return json({
    reports: reports.map(toReportDTO),
    totalCount,
  });
}
