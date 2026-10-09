import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { reportUpdateSubmissionSchema } from "@/lib/validation";
import { assessRisk } from "@/lib/moderation";
import { parseBotToken, verifyProofOfWork, reportRateLimit } from "@/lib/anti-abuse";
import { getClientIp, errorResponse } from "@/lib/server-utils";
import { sendTelegramAlert } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: reportId } = await params;

  if (!reportId) {
    return errorResponse("BAD_REQUEST", "Report ID is required");
  }

  const updates = await db.reportUpdate.findMany({
    where: {
      reportId,
      moderationStatus: "approved",
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      reportId: true,
      updateType: true,
      updateText: true,
      additionalCost: true,
      additionalDays: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    success: true,
    updates: updates.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
    })),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: reportId } = await params;

  if (!reportId) {
    return errorResponse("BAD_REQUEST", "Report ID is required");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("BAD_REQUEST", "Invalid JSON payload");
  }

  const parsed = reportUpdateSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("VALIDATION_ERROR", "ফর্মের তথ্য সঠিকভাবে দিন।", parsed.error.flatten().fieldErrors);
  }

  const data = parsed.data;

  // Honeypot check
  if (data.honeypot && data.honeypot.length > 0) {
    return errorResponse("BOT_DETECTED", "Bot verification failed", undefined, 422);
  }

  // PoW token verification
  const token = parseBotToken(data.botToken);
  if (!token || !verifyProofOfWork(token.challengeId, token.nonce)) {
    return errorResponse("BOT_VERIFICATION_FAILED", "বট ভেরিফিকেশন ব্যর্থ হয়েছে", undefined, 422);
  }

  // Rate limiting
  const ip = getClientIp(req);
  const rl = reportRateLimit(ip);
  if (!rl.allowed) {
    return errorResponse("RATE_LIMITED", "অতিরিক্ত অনুরোধ। কিছুক্ষণ পর আবার চেষ্টা করুন।", undefined, 429);
  }

  // Check parent report
  const parentReport = await db.report.findUnique({
    where: { id: reportId },
    select: { id: true, moderationStatus: true },
  });

  if (!parentReport || parentReport.moderationStatus !== "approved") {
    return errorResponse("NOT_FOUND", "মূল রিপোর্টটি পাওয়া যায়নি বা অনুমোদিত নয়", undefined, 404);
  }

  // PII redaction and risk scoring
  const risk = assessRisk({
    experienceText: data.updateText,
    totalCost: data.additionalCost ?? null,
    extraCost: null,
    intermediaryFee: null,
    timeTakenDays: data.additionalDays ?? null,
    visitCount: null,
  });

  const update = await db.reportUpdate.create({
    data: {
      reportId,
      updateType: data.updateType,
      updateText: risk.redactedText || data.updateText,
      additionalCost: data.additionalCost ?? null,
      additionalDays: data.additionalDays ?? null,
      moderationStatus: "pending",
      riskScore: risk.riskScore,
      riskFlags: JSON.stringify(risk.flags),
      clientIpHash: ip,
    },
  });

  // Notify Telegram Admin Channel
  const updateTypeLabels: Record<string, string> = {
    resolved: "সমস্যা সমাধান হয়েছে",
    additional_visit: "অতিরিক্ত খরচ / সময় লেগেছে",
    new_info: "নতুন তথ্য যোগ হয়েছে",
    status_change: "পরিস্থিতি পরিবর্তন হয়েছে",
  };

  const telegramMsg = [
    `🔄 <b>নতুন রিপোর্ট আপডেট জমা পড়েছে (Report Update)</b>`,
    `📋 মূল রিপোর্ট ID: <code>${reportId}</code>`,
    `📌 আপডেটের ধরন: <b>${updateTypeLabels[data.updateType] || data.updateType}</b>`,
    data.additionalCost ? `💰 অতিরিক্ত খরচ: ৳${data.additionalCost.toLocaleString("bn-BD")}` : "",
    data.additionalDays ? `⏱ অতিরিক্ত সময়: ${data.additionalDays} দিন` : "",
    `📝 বিবরণ:\n<i>${(risk.redactedText || data.updateText).slice(0, 300)}</i>`,
    `\n<i>অ্যাডমিন প্যানেল থেকে পর্যালোচনা ও অনুমোদন করুন।</i>`,
  ].filter(Boolean).join("\n");

  sendTelegramAlert(telegramMsg).catch(() => {});

  return NextResponse.json({
    success: true,
    message: "আপনার আপডেটটি সফলভাবে জমা হয়েছে। পর্যালোচনার পর এটি যুক্ত হবে।",
    updateId: update.id,
  });
}
