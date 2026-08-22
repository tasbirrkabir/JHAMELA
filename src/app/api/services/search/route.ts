// GET /api/services/search?q=...&locale=bn|en&location=...&limit=20
// Bilingual search across services + aliases. Returns ranked matches with report counts + sufficiency.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { searchQuerySchema } from "@/lib/validation";
import { computeAggregate, sufficiencyFromCount } from "@/lib/aggregation";
import { getClientIp, errorResponse, json, toServiceDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, " ");
}

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) {
    return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);
  }

  const url = new URL(req.url);
  const parsed = searchQuerySchema.safeParse({
    q: url.searchParams.get("q") ?? "",
    locale: url.searchParams.get("locale") || undefined,
    location: url.searchParams.get("location") || undefined,
    limit: url.searchParams.get("limit") || undefined,
  });
  if (!parsed.success) {
    return errorResponse("VALIDATION_ERROR", "Invalid search query.", parsed.error.flatten().fieldErrors as Record<string, string>);
  }
  const { q, locale, limit } = parsed.data;
  const qNorm = normalize(q);

  if (!qNorm) {
    return json({ results: [] });
  }

  // Match against service names + aliases. SQLite LIKE with normalized comparison.
  // We fetch candidate services via alias table OR direct name match.
  const aliasMatches = await db.serviceAlias.findMany({
    where: {
      OR: [
        { aliasNorm: { contains: qNorm } },
        // also reverse: q contains alias (handles abbreviations like "NID" matched as alias)
      ],
    },
    take: 200,
    include: { service: { include: { category: true } } },
  });

  // Also match canonical names directly
  const nameMatches = await db.service.findMany({
    where: {
      OR: [
        { nameBn: { contains: q } },
        { nameEn: { contains: q } },
        // normalized lowercase handled below too
      ],
    },
    take: 100,
    include: { category: true },
  });

  // Combine + rank by exact/alias match score
  const serviceMap = new Map<string, { service: typeof nameMatches[number]; score: number }>();
  for (const a of aliasMatches) {
    const s = a.service;
    if (!s) continue;
    let score = 2; // alias match base
    if (normalize(a.alias) === qNorm) score = 10; // exact alias
    else if (a.aliasNorm.startsWith(qNorm)) score = 6;
    const existing = serviceMap.get(s.id);
    if (!existing || existing.score < score) serviceMap.set(s.id, { service: s, score });
  }
  for (const s of nameMatches) {
    let score = 3;
    if (normalize(s.nameBn) === qNorm || normalize(s.nameEn) === qNorm) score = 12;
    else if (normalize(s.nameBn).startsWith(qNorm) || normalize(s.nameEn).startsWith(qNorm)) score = 8;
    const existing = serviceMap.get(s.id);
    if (!existing || existing.score < score) serviceMap.set(s.id, { service: s, score });
  }

  // Also do a broad LIKE search on names with lowercased comparison fallback (SQLite case-insensitive for ASCII by default)
  const likeMatches = await db.service.findMany({
    where: {
      OR: [{ nameBn: { contains: qNorm } }, { nameEn: { contains: qNorm } }],
    },
    take: 50,
    include: { category: true },
  });
  for (const s of likeMatches) {
    if (!serviceMap.has(s.id)) serviceMap.set(s.id, { service: s, score: 1 });
  }

  const ranked = [...serviceMap.values()].sort((a, b) => b.score - a.score).slice(0, limit);

  // Hydrate report counts + aggregates (only approved reports)
  const serviceIds = ranked.map((r) => r.service.id);
  const reportCountsRaw = await db.report.groupBy({
    by: ["serviceId"],
    where: { serviceId: { in: serviceIds, not: null }, moderationStatus: "approved" },
    _count: { id: true },
  });
  const reportCounts = reportCountsRaw.filter(
    (r): r is typeof r & { serviceId: string } => r.serviceId !== null
  );
  const countMap = new Map(reportCounts.map((r) => [r.serviceId, r._count.id]));

  const results = await Promise.all(
    ranked.map(async (r) => {
      const reports = await db.report.findMany({
        where: { serviceId: r.service.id, moderationStatus: "approved" },
        select: {
          totalCost: true, extraCost: true, timeTakenDays: true, visitCount: true,
          intermediaryStatus: true, intermediaryFee: true, hassleRating: true,
        },
        take: 500,
      });
      const agg = computeAggregate(reports);
      const count = countMap.get(r.service.id) ?? 0;
      return {
        service: toServiceDTO(r.service),
        reportCount: count,
        sufficiencyState: sufficiencyFromCount(count),
        medianCost: agg.medianTotalCost,
        intermediaryRate: agg.intermediaryRate,
      };
    })
  );

  // Popular fallback: if no matches, return popular services (those with most reports)
  if (results.length === 0) {
    const popularRaw = await db.report.groupBy({
      by: ["serviceId"],
      where: { moderationStatus: "approved", serviceId: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 6,
    });
    // Narrow away null serviceId
    const popular = popularRaw.filter(
      (p): p is typeof p & { serviceId: string } => p.serviceId !== null
    );
    const popularServices = await db.service.findMany({
      where: { id: { in: popular.map((p) => p.serviceId) } },
      include: { category: true },
    });
    const popularResults = await Promise.all(
      popularServices.map(async (s) => {
        const reports = await db.report.findMany({
          where: { serviceId: s.id, moderationStatus: "approved" },
          select: {
            totalCost: true, extraCost: true, timeTakenDays: true, visitCount: true,
            intermediaryStatus: true, intermediaryFee: true, hassleRating: true,
          },
          take: 500,
        });
        const agg = computeAggregate(reports);
        const matched = popular.find((p) => p.serviceId === s.id);
        const count = matched ? matched._count.id : 0;
        return {
          service: toServiceDTO(s),
          reportCount: count,
          sufficiencyState: sufficiencyFromCount(count),
          medianCost: agg.medianTotalCost,
          intermediaryRate: agg.intermediaryRate,
        };
      })
    );
    // Sort popular by count desc
    popularResults.sort((a, b) => b.reportCount - a.reportCount);
    return json({ results: [], popular: popularResults, locale });
  }

  return json({ results, locale });
}
