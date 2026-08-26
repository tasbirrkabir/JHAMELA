// JHAMELA — server-side helpers (IP extraction, hashing, DTO mapping)

import { createHash } from "crypto";
import type { headers } from "next/headers";

// Extract client IP from Next.js request headers (handles gateway forwarding).
// Returns a hashed identifier — never expose raw IP to client. (SECURITY_PRIVACY.md §4)
export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  const xReal = req.headers.get("x-real-ip");
  const raw = xff?.split(",")[0]?.trim() || xReal || "unknown";
  return hashIp(raw);
}

// Hash IP for storage/lookup (one-way). Not exposed publicly.
export function hashIp(ip: string): string {
  if (ip === "unknown" || !ip) return "unknown";
  return createHash("sha256").update(ip + "|" + (process.env.IP_HASH_SALT || "jh-salt")).digest("hex").slice(0, 24);
}

// JSON response helper
export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

export function errorResponse(
  code: string,
  message: string,
  fields?: Record<string, string>,
  status = 400
): Response {
  return json({ error: { code, message, fields } }, status);
}

// ---------------------------------------------------------------------------
// DTO mapping (Prisma -> safe public DTO). Never leak internal fields.
// ---------------------------------------------------------------------------
import type { Report, Service, Location, AggregateSnapshot, Category } from "@prisma/client";

export function toServiceDTO(s: Service & { category?: Category | null }): {
  id: string; slug: string; nameBn: string; nameEn: string;
  categorySlug?: string; categoryNameBn?: string; categoryNameEn?: string;
  descriptionBn?: string | null; descriptionEn?: string | null; officialInfoUrl?: string | null;
} {
  return {
    id: s.id,
    slug: s.slug,
    nameBn: s.nameBn,
    nameEn: s.nameEn,
    categorySlug: s.category?.slug,
    categoryNameBn: s.category?.nameBn,
    categoryNameEn: s.category?.nameEn,
    descriptionBn: s.descriptionBn,
    descriptionEn: s.descriptionEn,
    officialInfoUrl: s.officialInfoUrl,
  };
}

export function toLocationDTO(l: Location): {
  id: string; slug: string; division: string; divisionBn: string;
  district: string; districtBn: string; cityArea?: string | null;
  labelBn: string; labelEn: string;
} {
  return {
    id: l.id,
    slug: l.slug,
    division: l.division,
    divisionBn: l.divisionBn,
    district: l.district,
    districtBn: l.districtBn,
    cityArea: l.cityArea,
    labelBn: `${l.districtBn}, ${l.divisionBn}`,
    labelEn: `${l.district}, ${l.division}`,
  };
}

export function toReportDTO(
  r: Report & {
    service?: Service | null;
    location?: Location | null;
    upazila?: {
      nameBn: string;
      nameEn: string;
      district?: {
        nameBn: string;
        nameEn: string;
        division?: { nameBn: string; nameEn: string };
      };
    } | null;
  }
): {
  id: string; serviceId: string | null; serviceSlug: string; serviceNameBn: string; serviceNameEn: string;
  locationId: string | null; locationLabelBn: string; locationLabelEn: string;
  totalCost: number | null; extraCost: number | null; timeTakenDays: number | null;
  visitCount: number | null; intermediaryStatus: string; intermediaryFee: number | null;
  hassleRating: number; experienceText: string | null; userLink: string | null; evidenceAttached: boolean;
  sameExperienceCount: number; problemType: string | null; clusterId: string | null;
  submittedAt: string;
} {
  const serviceNameBn = r.service?.nameBn ?? r.serviceText ?? "অন্যান্য সেবা";
  const serviceNameEn = r.service?.nameEn ?? r.serviceText ?? "Other Service";
  const serviceSlug = r.service?.slug ?? "other";

  let locationLabelBn = "অনুল্লেখিত এলাকা";
  let locationLabelEn = "Unspecified Area";
  if (r.upazila) {
    const divBn = r.upazila.district?.division?.nameBn;
    const divEn = r.upazila.district?.division?.nameEn;
    const dstBn = r.upazila.district?.nameBn;
    const dstEn = r.upazila.district?.nameEn;
    const upzBn = r.upazila.nameBn;
    const upzEn = r.upazila.nameEn;

    if (divBn && dstBn) {
      locationLabelBn = `${divBn} → ${dstBn} → ${upzBn}`;
    } else if (dstBn) {
      locationLabelBn = `${dstBn} → ${upzBn}`;
    } else {
      locationLabelBn = upzBn;
    }

    if (divEn && dstEn) {
      locationLabelEn = `${divEn} → ${dstEn} → ${upzEn}`;
    } else if (dstEn) {
      locationLabelEn = `${dstEn} → ${upzEn}`;
    } else {
      locationLabelEn = upzEn;
    }
  } else if (r.location) {
    locationLabelBn = `${r.location.districtBn}, ${r.location.divisionBn}`;
    locationLabelEn = `${r.location.district}, ${r.location.division}`;
  } else if (r.locationText) {
    locationLabelBn = r.locationText;
    locationLabelEn = r.locationText;
  }

  return {
    id: r.id,
    serviceId: r.serviceId,
    serviceSlug,
    serviceNameBn,
    serviceNameEn,
    locationId: r.locationId,
    locationLabelBn,
    locationLabelEn,
    totalCost: r.totalCost,
    extraCost: r.extraCost,
    timeTakenDays: r.timeTakenDays,
    visitCount: r.visitCount,
    intermediaryStatus: r.intermediaryStatus,
    intermediaryFee: r.intermediaryFee,
    hassleRating: r.hassleRating,
    // experienceText stored already-redacted version
    experienceText: r.experienceText,
    // user-submitted link
    userLink: r.userLink,
    evidenceAttached: r.evidenceAttached,
    sameExperienceCount: r.sameExperienceCount ?? 0,
    problemType: r.problemType ?? null,
    clusterId: r.clusterId ?? null,
    submittedAt: r.submittedAt.toISOString(),
  };
}
