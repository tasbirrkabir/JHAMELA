// GET /api/hero/aggregate — canonical real-data feed for the hero visualization.
// Reuses existing aggregation logic. Returns ONLY approved-report aggregate counts.
// Never exposes individual report content, identity, IP, or moderation metadata.
// (SECURITY_PRIVACY.md: hero consumes aggregate approved data only.)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export interface HeroCluster {
  key: string;          // service slug OR location slug
  labelBn: string;
  labelEn: string;
  count: number;        // approved report count
}

export interface HeroAggregate {
  totalApproved: number;
  byService: HeroCluster[];
  byLocation: HeroCluster[];
  intermediaryRate: number | null; // 0..1 among determinate reports
  lastUpdated: string | null; // ISO timestamp of most recent approved report, or null if none
  computedAt: string;  // ISO — when this aggregate was computed
}

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) {
    return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);
  }

  // Total approved
  const totalApproved = await db.report.count({ where: { moderationStatus: "approved" } });

  // By service (only services with ≥1 approved report — no empty clusters)
  // Filter out null serviceId (reports with "Other" manual service entry)
  const byServiceGroupsRaw = await db.report.groupBy({
    by: ["serviceId"],
    where: { moderationStatus: "approved", serviceId: { not: null } },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
  });
  // Narrow away null serviceId (schema is nullable, but the where-clause guarantees non-null here)
  const byServiceGroups = byServiceGroupsRaw.filter(
    (g): g is typeof g & { serviceId: string } => g.serviceId !== null
  );
  const serviceIds = byServiceGroups.map((g) => g.serviceId);
  const services = serviceIds.length > 0
    ? await db.service.findMany({ where: { id: { in: serviceIds } }, select: { id: true, slug: true, nameBn: true, nameEn: true } })
    : [];
  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const byService: HeroCluster[] = byServiceGroups
    .map((g) => {
      const s = serviceMap.get(g.serviceId);
      if (!s) return null;
      return { key: s.slug, labelBn: s.nameBn, labelEn: s.nameEn, count: g._count.id };
    })
    .filter((x): x is HeroCluster => x !== null);

  // By location
  const byLocationGroupsRaw = await db.report.groupBy({
    by: ["locationId"],
    where: { moderationStatus: "approved", locationId: { not: null } },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
  });
  const byLocationGroups = byLocationGroupsRaw.filter(
    (g): g is typeof g & { locationId: string } => g.locationId !== null
  );
  const locationIds = byLocationGroups.map((g) => g.locationId);
  const locations = locationIds.length > 0
    ? await db.location.findMany({ where: { id: { in: locationIds } }, select: { id: true, slug: true, district: true, districtBn: true, division: true, divisionBn: true } })
    : [];
  const locationMap = new Map(locations.map((l) => [l.id, l]));
  const byLocation: HeroCluster[] = byLocationGroups
    .map((g) => {
      const l = locationMap.get(g.locationId);
      if (!l) return null;
      return {
        key: l.slug,
        labelBn: `${l.districtBn}, ${l.divisionBn}`,
        labelEn: `${l.district}, ${l.division}`,
        count: g._count.id,
      };
    })
    .filter((x): x is HeroCluster => x !== null);

  // Intermediary rate (among determinate — not prefer_not_to_say)
  const determinate = await db.report.count({
    where: { moderationStatus: "approved", intermediaryStatus: { not: "prefer_not_to_say" } },
  });
  const usedIntermediary = await db.report.count({
    where: { moderationStatus: "approved", intermediaryStatus: { in: ["yes", "assisted_by_known_person"] } },
  });
  const intermediaryRate = determinate > 0 ? usedIntermediary / determinate : null;

  // Most recent approved report timestamp (for freshness signal)
  const latest = await db.report.findFirst({
    where: { moderationStatus: "approved" },
    orderBy: { submittedAt: "desc" },
    select: { submittedAt: true },
  });

  const payload: HeroAggregate = {
    totalApproved,
    byService,
    byLocation,
    intermediaryRate,
    lastUpdated: latest ? latest.submittedAt.toISOString() : null,
    computedAt: new Date().toISOString(),
  };

  return json(payload, 200, {
    "cache-control": "public, max-age=30, stale-while-revalidate=60",
  });
}
