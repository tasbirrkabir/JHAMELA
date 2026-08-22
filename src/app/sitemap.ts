// sitemap.xml — dynamic sitemap (SEO.md + GEO)
// Includes: homepage, services with approved reports, legal/info pages.
// Excludes: admin routes, API routes, report submission, pending/hidden services.
// Only services with ≥1 approved report are included (thin-page prevention — SEO.md §4).

import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const BASE_URL = "https://jhamela.local";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Services with approved reports only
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
    // Homepage
    {
      url: `${BASE_URL}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    // Service intelligence pages (only those with approved reports)
    ...eligibleServices.map((s) => ({
      url: `${BASE_URL}/?service=${encodeURIComponent(s.slug)}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    // Legal / info pages
    {
      url: `${BASE_URL}/?view=about`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/?view=privacy`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/?view=terms`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/?view=guidelines`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/?view=moderation-policy`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    },
    // llms.txt for AI systems
    {
      url: `${BASE_URL}/llms.txt`,
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
  ];

  return entries;
}
