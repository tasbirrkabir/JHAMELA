// GET /api/clusters/[slug] — detail of an issue cluster with timeline and reports
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { recalculateCluster, ensureSeedClusters } from "@/lib/clustering";
import { json, errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    await ensureSeedClusters();

    let cluster = await db.issueCluster.findUnique({
      where: { slug },
      include: {
        reports: {
          where: { moderationStatus: "approved" },
          include: {
            service: { select: { nameBn: true, nameEn: true } },
            upazila: { select: { nameBn: true, nameEn: true, district: { select: { nameBn: true, nameEn: true } } } },
          },
          orderBy: { submittedAt: "desc" },
          take: 50,
        },
        confirmations: {
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!cluster) {
      return errorResponse("NOT_FOUND", "Issue cluster not found.", undefined, 404);
    }

    // Recalculate stats if needed
    await recalculateCluster(cluster.id);

    const formattedReports = cluster.reports.map((r) => ({
      id: r.id,
      serviceId: r.serviceId ?? "",
      serviceSlug: r.service?.nameEn ? r.service.nameEn.toLowerCase().replace(/\s+/g, "_") : "",
      serviceNameBn: r.service?.nameBn ?? r.serviceText ?? "অন্যান্য সেবা",
      serviceNameEn: r.service?.nameEn ?? r.serviceText ?? "Other Service",
      locationId: r.locationId ?? "",
      locationLabelBn: r.upazila ? `${r.upazila.district.nameBn}, ${r.upazila.nameBn}` : r.locationText ?? "",
      locationLabelEn: r.upazila ? `${r.upazila.district.nameEn}, ${r.upazila.nameEn}` : r.locationText ?? "",
      totalCost: r.totalCost,
      extraCost: r.extraCost,
      timeTakenDays: r.timeTakenDays,
      visitCount: r.visitCount,
      intermediaryStatus: r.intermediaryStatus as any,
      intermediaryFee: r.intermediaryFee,
      hassleRating: r.hassleRating,
      experienceText: r.experienceText,
      evidenceAttached: r.evidenceAttached,
      sameExperienceCount: r.sameExperienceCount,
      submittedAt: r.submittedAt.toISOString(),
    }));

    return json({
      cluster: {
        id: cluster.id,
        slug: cluster.slug,
        titleBn: cluster.titleBn,
        titleEn: cluster.titleEn,
        summaryBn: cluster.summaryBn,
        summaryEn: cluster.summaryEn,
        categorySlug: cluster.categorySlug,
        affectedCount: cluster.affectedCount,
        severity: cluster.severity,
        jhamelaScore: cluster.jhamelaScore,
        status: cluster.status,
        keywords: (() => { try { return JSON.parse(cluster.keywords || "[]"); } catch { return []; } })(),
        tags: (() => { try { return JSON.parse(cluster.tags || "[]"); } catch { return []; } })(),
        reports: formattedReports,
        recentConfirmations: cluster.confirmations.map((c) => ({
          id: c.id,
          reactionType: c.reactionType,
          shortText: c.shortText,
          locationText: c.locationText,
          createdAt: c.createdAt.toISOString(),
        })),
        createdAt: cluster.createdAt.toISOString(),
        updatedAt: cluster.updatedAt.toISOString(),
      },
    });
  } catch (err: unknown) {
    console.error("[API cluster slug] Error:", err instanceof Error ? err.message : "Unknown");
    return errorResponse("INTERNAL_ERROR", "Failed to retrieve issue cluster.", undefined, 500);
  }
}
