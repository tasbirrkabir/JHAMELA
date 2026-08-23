// sitemap.xml — dynamic sitemap (SEO.md + GEO)
// Includes: homepage, server-rendered service pages with approved reports, legal/info pages, llms.txt.
// Excludes: admin routes, API routes, report submission, pending/hidden services.

import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const BASE_URL = "https://jhamela.local";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
  const eligibleServices = services.filter((s) => eligibleIds.has(s.id));

  const entries: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    // Server-rendered crawlable service pages (GEO)
    ...eligibleServices.map((s) => ({
      url: `${BASE_URL}/services/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // Interactive SPA service pages (for users with JS)
    ...eligibleServices.map((s) => ({
      url: `${BASE_URL}/?service=${encodeURIComponent(s.slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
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
