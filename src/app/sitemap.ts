import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://jhamela-gules.vercel.app";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/map`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/weekly-report`, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/reports`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/services`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/categories`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/locations`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/issues`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/share`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE_URL}/privacy`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/terms`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/guidelines`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/moderation-policy`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/llms.txt`, changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const [services, categories, divisions, districts, clusters, reports] = await Promise.all([
      db.service.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
      db.category.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
      db.division.findMany({ where: { active: true }, select: { slug: true } }),
      db.district.findMany({ where: { active: true }, include: { division: true } }),
      db.issueCluster.findMany({ where: { status: "active" }, select: { slug: true, updatedAt: true } }),
      db.report.findMany({ where: { moderationStatus: "approved" }, select: { id: true, submittedAt: true } }),
    ]);

    const serviceRoutes: MetadataRoute.Sitemap = services.map((s) => ({
      url: `${BASE_URL}/services/${s.slug}`,
      lastModified: s.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
      url: `${BASE_URL}/categories/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const divisionRoutes: MetadataRoute.Sitemap = divisions.map((d) => ({
      url: `${BASE_URL}/locations/${d.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const districtRoutes: MetadataRoute.Sitemap = districts.map((dst) => {
      const shortSlug = dst.slug.replace(`${dst.division.slug}-`, "");
      return {
        url: `${BASE_URL}/locations/${dst.division.slug}/${shortSlug}`,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    });

    const clusterRoutes: MetadataRoute.Sitemap = clusters.map((cl) => ({
      url: `${BASE_URL}/issues/${cl.slug}`,
      lastModified: cl.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

    const reportRoutes: MetadataRoute.Sitemap = reports.map((r) => ({
      url: `${BASE_URL}/reports/${r.id}`,
      lastModified: r.submittedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

    return [
      ...staticRoutes,
      ...serviceRoutes,
      ...categoryRoutes,
      ...divisionRoutes,
      ...districtRoutes,
      ...clusterRoutes,
      ...reportRoutes,
    ];
  } catch {
    return staticRoutes;
  }
}
