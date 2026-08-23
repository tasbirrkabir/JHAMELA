// sitemap.xml — dynamic sitemap (SEO.md + GEO)
// CANONICAL service URLs: /services/[slug] (server-rendered, crawlable)
// SPA `?service=` URLs are NOT listed — they are interactive-only, not canonical.
// Excludes: admin routes, API routes, report submission, pending/hidden services.

import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const BASE_URL = "https://jhamela.local";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let eligibleServices: Array<{ slug: string; updatedAt: Date }> = [];
  try {
    const services = await db.service.findMany({
      where: { active: true },
      select: { slug: true, updatedAt: true, id: true },
      orderBy: { nameEn: "asc" },
    });

    const withReports = await db.report.groupBy({
      by: ["serviceId"],
      where: { moderationStatus: "approved" },
      _count: { id: true },
    });
    const eligibleIds = new Set(withReports.map((r) => r.serviceId));
    eligibleServices = services.filter((s) => eligibleIds.has(s.id));
  } catch {
    // Graceful fallback if database is not reachable at build time
    eligibleServices = [];
  }

  const entries: MetadataRoute.Sitemap = [
    // Homepage
    { url: `${BASE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    // Canonical server-rendered service pages (PRIMARY SEO/GEO URLs)
    ...eligibleServices.map((s) => ({
      url: `${BASE_URL}/services/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // Legal / info pages
    { url: `${BASE_URL}/?view=about`, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${BASE_URL}/?view=privacy`, changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${BASE_URL}/?view=terms`, changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${BASE_URL}/?view=guidelines`, changeFrequency: "monthly" as const, priority: 0.4 },
    { url: `${BASE_URL}/?view=moderation-policy`, changeFrequency: "monthly" as const, priority: 0.4 },
    // AI-readable content
    { url: `${BASE_URL}/llms.txt`, changeFrequency: "monthly" as const, priority: 0.3 },
  ];

  return entries;
}
