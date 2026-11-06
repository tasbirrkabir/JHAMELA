// GET /api/categories - list categories + their services (for discovery / report flow)
// With withServices=true and withCounts=true, includes approved report counts per service.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json, toServiceDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";
import { sufficiencyFromCount } from "@/lib/aggregation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const url = new URL(req.url);
  const withServices = url.searchParams.get("withServices") === "true";
  const withCounts = url.searchParams.get("withCounts") === "true";

  try {
    // Branch the query so each path has a definite Prisma include type (avoids union narrowing issues).
    if (withServices) {
      const categories = await db.category.findMany({
        where: { active: true },
        orderBy: { nameEn: "asc" },
        include: { services: { where: { active: true }, orderBy: { nameEn: "asc" } } },
      });

      // If withCounts, fetch approved report counts per service across all categories
      let countMap = new Map<string, number>();
      if (withCounts) {
        const allServiceIds = categories.flatMap((c) => c.services.map((s) => s.id));
        if (allServiceIds.length > 0) {
          const counts = await db.report.groupBy({
            by: ["serviceId"],
            where: { serviceId: { in: allServiceIds }, moderationStatus: "approved" },
            _count: { id: true },
          });
          // serviceId is nullable in schema; filter nulls for the map
          countMap = new Map(
            counts
              .filter((r): r is typeof r & { serviceId: string } => r.serviceId !== null)
              .map((r) => [r.serviceId, r._count.id])
          );
        }
      }

      return json({
        categories: categories.map((c) => ({
          id: c.id, slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn,
          services: c.services.map((s) => ({
            ...toServiceDTO(s),
            ...(withCounts
              ? {
                  reportCount: countMap.get(s.id) ?? 0,
                  sufficiencyState: sufficiencyFromCount(countMap.get(s.id) ?? 0),
                }
              : {}),
          })),
        })),
      }, 200, { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" });
    }

    // No services requested - return categories only
    const categories = await db.category.findMany({
      where: { active: true },
      orderBy: { nameEn: "asc" },
    });

    return json({
      categories: categories.map((c) => ({
        id: c.id, slug: c.slug, nameBn: c.nameBn, nameEn: c.nameEn,
      })),
    }, 200, { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" });
  } catch (err: unknown) {
    console.error("[API categories] Query error:", err instanceof Error ? err.message : "Unknown error");
    return errorResponse("INTERNAL_ERROR", "Failed to retrieve categories.", undefined, 500);
  }
}
