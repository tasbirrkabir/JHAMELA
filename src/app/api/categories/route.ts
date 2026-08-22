// GET /api/categories — list categories + their services (for discovery / report flow)
// With withServices=true and withCounts=true, includes approved report counts per service.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json, toServiceDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";
import { sufficiencyFromCount } from "@/lib/aggregation";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const url = new URL(req.url);
  const withServices = url.searchParams.get("withServices") === "true";
  const withCounts = url.searchParams.get("withCounts") === "true";

  const categories = await db.category.findMany({
    where: { active: true },
    orderBy: { nameEn: "asc" },
    include: withServices ? { services: { where: { active: true }, orderBy: { nameEn: "asc" } } } : false,
  });

  // If withCounts, fetch approved report counts per service across all categories
  let countMap = new Map<string, number>();
  if (withCounts && withServices) {
    const allServiceIds = categories.flatMap((c) => (c.services ?? []).map((s) => s.id));
    if (allServiceIds.length > 0) {
      const counts = await db.report.groupBy({
        by: ["serviceId"],
        where: { serviceId: { in: allServiceIds }, moderationStatus: "approved" },
        _count: { _all: true },
      });
      countMap = new Map(counts.map((r) => [r.serviceId, r._count._all]));
    }
  }
  const finalCountMap = countMap;

  return json({
    categories: categories.map((c) => ({
      id: c.id, slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn,
      ...(withServices
        ? {
            services: (c.services ?? []).map((s) => ({
              ...toServiceDTO(s),
              ...(withCounts ? { reportCount: finalCountMap.get(s.id) ?? 0, sufficiencyState: sufficiencyFromCount(finalCountMap.get(s.id) ?? 0) } : {}),
            })),
          }
        : {}),
    })),
  });
}
