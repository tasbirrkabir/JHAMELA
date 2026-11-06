// GET /api/services/[slug]?location=<locationSlug>
// Returns canonical service metadata + eligible aggregate data + recent reports.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { computeAggregate, selfVsIntermediary, sufficiencyFromCount } from "@/lib/aggregation";
import { getClientIp, errorResponse, json, toReportDTO, toServiceDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const { slug } = await params;
  const url = new URL(req.url);
  const locationSlug = url.searchParams.get("location");
  const reportLimit = Math.min(50, Number(url.searchParams.get("reportLimit") ?? 20));

  const service = await db.service.findUnique({
    where: { slug },
    include: { category: true },
  });
  if (!service) return errorResponse("NOT_FOUND", "Service not found.", undefined, 404);

  // Location (optional)
  let location: { id: string; slug: string; district: string; districtBn: string; division: string; divisionBn: string } | null = null;
  if (locationSlug && locationSlug !== "all") {
    const found = await db.location.findUnique({ where: { slug: locationSlug } });
    if (!found) return errorResponse("NOT_FOUND", "Location not found.", undefined, 404);
    location = found;
  }

  // Eligible reports: approved, within scope (service + optional location)
  const whereClause = {
    serviceId: service.id,
    moderationStatus: "approved" as const,
    ...(location ? { locationId: location.id } : {}),
  };

  const reports = await db.report.findMany({
    where: whereClause,
    include: { service: true, location: true },
    orderBy: { submittedAt: "desc" },
    take: 500, // cap for aggregation
  });

  const agg = computeAggregate(reports.map((r) => ({
    totalCost: r.totalCost,
    extraCost: r.extraCost,
    timeTakenDays: r.timeTakenDays,
    visitCount: r.visitCount,
    intermediaryStatus: r.intermediaryStatus,
    intermediaryFee: r.intermediaryFee,
    hassleRating: r.hassleRating,
  })));

  // self-service vs intermediary comparison (requires selfServicePossible - re-query)
  const reportsWithSelf = await db.report.findMany({
    where: { ...whereClause, selfServicePossible: { not: null } },
    select: {
      intermediaryStatus: true,
      totalCost: true,
      timeTakenDays: true,
      visitCount: true,
      selfServicePossible: true,
    },
    take: 500,
  });
  const comparison = selfVsIntermediary(reportsWithSelf);

  // selfServiceRate: among intermediary-users who answered
  const interUsers = reportsWithSelf.filter(
    (r) => r.intermediaryStatus === "yes" || r.intermediaryStatus === "assisted_by_known_person"
  );
  const selfServiceRate = interUsers.length > 0
    ? interUsers.filter((r) => r.selfServicePossible === "yes").length / interUsers.length
    : null;

  // Locations that have reports for this service (for the location selector)
  const locationsWithReports = await db.report.findMany({
    where: { serviceId: service.id, moderationStatus: "approved", locationId: { not: null } },
    select: { locationId: true },
    distinct: ["locationId"],
  });
  // Narrow away null locationId (schema nullable; filtered by where-clause)
  const locationIds = [
    ...new Set(
      locationsWithReports
        .map((r) => r.locationId)
        .filter((id): id is string => id !== null)
    ),
  ];
  const availableLocations = await db.location.findMany({
    where: { id: { in: locationIds } },
    orderBy: { division: "asc" },
  });

  // Recent reports (paginated slice)
  const recentReports = reports.slice(0, reportLimit).map(toReportDTO);

  const lastUpdated = reports.length > 0
    ? reports.reduce((m, r) => (r.submittedAt > m ? r.submittedAt : m), reports[0].submittedAt)
    : null;

  return json({
    service: toServiceDTO(service),
    location: location
      ? {
          id: location.id, slug: location.slug,
          labelBn: `${location.districtBn}, ${location.divisionBn}`,
          labelEn: `${location.district}, ${location.division}`,
        }
      : null,
    availableLocations: availableLocations.map((l) => ({
      id: l.id, slug: l.slug,
      labelBn: `${l.districtBn}, ${l.divisionBn}`,
      labelEn: `${l.district}, ${l.division}`,
    })),
    aggregate: {
      reportCount: agg.reportCount,
      medianTotalCost: agg.medianTotalCost,
      medianExtraCost: agg.medianExtraCost,
      medianTimeDays: agg.medianTimeDays,
      medianVisitCount: agg.medianVisitCount,
      intermediaryRate: agg.intermediaryRate,
      selfServiceRate,
      medianHassleRating: agg.medianHassleRating,
      sufficiencyState: agg.sufficiencyState,
    },
    comparison,
    reports: recentReports,
    lastUpdated: lastUpdated ? lastUpdated.toISOString() : null,
  });
}
