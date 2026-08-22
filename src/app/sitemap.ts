// sitemap.xml — dynamic sitemap (SEO.md)
// Only includes services that have approved reports (no thin/empty pages — SEO.md §4).
import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await db.service.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true, id: true },
  });

  // Only include services with at least one approved report (thin-page prevention)
  const withReports = await db.report.groupBy({
    by: ["serviceId"],
    where: { moderationStatus: "approved" },
    _count: { _all: true },
  });
  const eligibleIds = new Set(withReports.map((r) => r.serviceId));
  const eligible = services.filter((s) => eligibleIds.has(s.id));

  const base = "https://jhamela.local";
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    ...eligible.map((s) => ({
      url: `${base}/?service=${encodeURIComponent(s.slug)}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
  return entries;
}
