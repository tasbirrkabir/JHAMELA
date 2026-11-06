// GET /api/services/trending?limit=6
// Returns services ranked by a real, transparent trending algorithm:
//   trendScore = recent7 (0.60) + recent30 (0.25) + lifetime (0.15), log-normalized.
// Only approved reports count. Only services with ≥1 approved report appear.
// The frontend renders this ranking as-is - backend owns the ordering.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json, toServiceDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";
import { rankTrending, eligibleForTrending, type ServiceTrendInput } from "@/lib/trending";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const url = new URL(req.url);
  const limit = Math.min(12, Math.max(1, Number(url.searchParams.get("limit") ?? 6)));

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Aggregate per-service counts in three windows (approved reports only)
  // We do this with three groupBy queries on the Report table.
  const whereApproved = { moderationStatus: "approved" as const, serviceId: { not: null } };

  const [lifetimeGroups, recent30Groups, recent7Groups] = await Promise.all([
    db.report.groupBy({
      by: ["serviceId"],
      where: whereApproved,
      _count: { id: true },
    }),
    db.report.groupBy({
      by: ["serviceId"],
      where: { ...whereApproved, submittedAt: { gte: thirtyDaysAgo } },
      _count: { id: true },
    }),
    db.report.groupBy({
      by: ["serviceId"],
      where: { ...whereApproved, submittedAt: { gte: sevenDaysAgo } },
      _count: { id: true },
    }),
  ]);

  const lifetimeMap = new Map(lifetimeGroups.map((g) => [g.serviceId, g._count.id]));
  const recent30Map = new Map(recent30Groups.map((g) => [g.serviceId, g._count.id]));
  const recent7Map = new Map(recent7Groups.map((g) => [g.serviceId, g._count.id]));

  // Build trend inputs for every service with ≥1 approved report
  const inputs: ServiceTrendInput[] = [];
  for (const [serviceId, lifetimeCount] of lifetimeMap) {
    if (!serviceId) continue;
    inputs.push({
      serviceId,
      lifetimeCount,
      recent30Count: recent30Map.get(serviceId) ?? 0,
      recent7Count: recent7Map.get(serviceId) ?? 0,
    });
  }

  const eligible = eligibleForTrending(inputs);
  const ranked = rankTrending(eligible).slice(0, limit);

  // Hydrate with service + category metadata
  const serviceIds = ranked.map((r) => r.serviceId);
  const services = serviceIds.length > 0
    ? await db.service.findMany({
        where: { id: { in: serviceIds } },
        include: { category: true },
      })
    : [];
  const serviceMap = new Map(services.map((s) => [s.id, s]));

  const result = ranked.map((r) => {
    const svc = serviceMap.get(r.serviceId);
    if (!svc) return null;
    const dto = toServiceDTO(svc);
    return {
      service: {
        ...dto,
        reportCount: r.lifetimeCount,
        sufficiencyState: undefined,
      },
      approvedReportCount: r.lifetimeCount,
      recent7Count: r.recent7Count,
      recent30Count: r.recent30Count,
      trendScore: r.trendScore, // included for debugging/transparency in API, NOT shown in UI
      trendState: r.trendState,
    };
  }).filter(Boolean);

  return json(
    { services: result, computedAt: now.toISOString() },
    200,
    { "cache-control": "public, max-age=30, stale-while-revalidate=60" }
  );
}
