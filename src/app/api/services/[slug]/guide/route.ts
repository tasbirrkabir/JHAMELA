import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import { errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  if (!slug) {
    return errorResponse("BAD_REQUEST", "Service slug is required");
  }

  const service = await db.service.findUnique({
    where: { slug },
    include: {
      category: true,
      guide: true,
      reports: {
        where: { moderationStatus: "approved" },
        select: {
          id: true,
          totalCost: true,
          extraCost: true,
          timeTakenDays: true,
          visitCount: true,
          intermediaryStatus: true,
          hassleRating: true,
        },
      },
    },
  });

  if (!service) {
    return errorResponse("NOT_FOUND", "Service not found", undefined, 404);
  }

  // Calculate actual community ground reality
  const reports = service.reports;
  const sampleSize = reports.length;
  const scoreResult = computeJhamelaScore(reports);

  // Safe medians and rates
  const costs = reports.map((r) => r.totalCost).filter((c): c is number => c != null && c > 0).sort((a, b) => a - b);
  const medianCost = costs.length > 0 ? costs[Math.floor(costs.length / 2)] : null;

  const times = reports.map((r) => r.timeTakenDays).filter((t): t is number => t != null && t >= 0).sort((a, b) => a - b);
  const medianTimeDays = times.length > 0 ? times[Math.floor(times.length / 2)] : null;

  const visits = reports.map((r) => r.visitCount).filter((v): v is number => v != null && v > 0).sort((a, b) => a - b);
  const medianVisits = visits.length > 0 ? visits[Math.floor(visits.length / 2)] : null;

  const dalalCount = reports.filter((r) => r.intermediaryStatus === "yes").length;
  const dalalRate = sampleSize > 0 ? Math.round((dalalCount / sampleSize) * 100) : null;

  let guideData: any = null;
  if (service.guide) {
    let reqDocsBn: string[] = [];
    let reqDocsEn: string[] = [];
    let procBn: string[] = [];
    let procEn: string[] = [];

    try { reqDocsBn = JSON.parse(service.guide.requiredDocsBn); } catch {}
    try { reqDocsEn = JSON.parse(service.guide.requiredDocsEn); } catch {}
    try { procBn = JSON.parse(service.guide.officialProcessBn); } catch {}
    try { procEn = JSON.parse(service.guide.officialProcessEn); } catch {}

    guideData = {
      id: service.guide.id,
      serviceId: service.guide.serviceId,
      summaryBn: service.guide.summaryBn,
      summaryEn: service.guide.summaryEn,
      requiredDocsBn: reqDocsBn,
      requiredDocsEn: reqDocsEn,
      officialFeeBdt: service.guide.officialFeeBdt,
      officialFeeNotesBn: service.guide.officialFeeNotesBn,
      officialFeeNotesEn: service.guide.officialFeeNotesEn,
      officialProcessBn: procBn,
      officialProcessEn: procEn,
      officeLocationsBn: service.guide.officeLocationsBn,
      officeLocationsEn: service.guide.officeLocationsEn,
      officialUrl: service.guide.officialUrl || service.officialInfoUrl,
      sourceCitationBn: service.guide.sourceCitationBn,
      sourceCitationEn: service.guide.sourceCitationEn,
      lastCheckedAt: service.guide.lastCheckedAt.toISOString(),
    };
  }

  return NextResponse.json({
    service: {
      id: service.id,
      slug: service.slug,
      nameBn: service.nameBn,
      nameEn: service.nameEn,
      categoryNameBn: service.category?.nameBn,
      categoryNameEn: service.category?.nameEn,
    },
    guide: guideData,
    groundReality: {
      sampleSize,
      jhamelaScore: scoreResult.score,
      sufficiency: scoreResult.confidence,
      medianCost,
      medianTimeDays,
      medianVisits,
      dalalRate,
    },
  });
}
