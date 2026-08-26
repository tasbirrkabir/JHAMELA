// POST /api/reports/[id]/same-experience — record "আমার সাথেও হয়েছে" or similar reaction
// GET /api/reports/[id]/same-experience — get aggregate reaction counts
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json, hashIp } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: reportId } = await context.params;

  const report = await db.report.findUnique({
    where: { id: reportId },
    select: {
      id: true,
      sameExperienceCount: true,
      sameExperiences: {
        select: { reactionType: true },
      },
    },
  });

  if (!report) {
    return errorResponse("NOT_FOUND", "Report not found.", undefined, 404);
  }

  const reactions = {
    sameAsReported: report.sameExperiences.filter((r) => r.reactionType === "same_as_reported").length,
    similarExperience: report.sameExperiences.filter((r) => r.reactionType === "similar_experience").length,
    differentExperience: report.sameExperiences.filter((r) => r.reactionType === "different_experience").length,
  };

  return json({
    reportId: report.id,
    totalCount: Math.max(report.sameExperienceCount, report.sameExperiences.length),
    reactions,
  });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id: reportId } = await context.params;
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) {
    return errorResponse("RATE_LIMITED", "Too many reactions. Please wait.", undefined, 429);
  }

  const report = await db.report.findUnique({
    where: { id: reportId },
    select: { id: true, clusterId: true, sameExperienceCount: true },
  });

  if (!report) {
    return errorResponse("NOT_FOUND", "Report not found.", undefined, 404);
  }

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const reactionType =
    body.reactionType === "similar_experience" || body.reactionType === "different_experience"
      ? body.reactionType
      : "same_as_reported";

  const shortText = typeof body.shortText === "string" ? body.shortText.slice(0, 300) : null;
  const locationText = typeof body.locationText === "string" ? body.locationText.slice(0, 100) : null;
  const approxDate = typeof body.approxDate === "string" ? body.approxDate : null;
  const ipHash = hashIp(ip);

  // Prevent spamming identical IP within 1 hour on the same report
  const existingRecent = await db.sameExperience.findFirst({
    where: {
      reportId: report.id,
      clientIpHash: ipHash,
      createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) },
    },
  });

  if (existingRecent) {
    // Already recorded recently, return current count gracefully
    return json({
      success: true,
      message: "Already counted",
      totalCount: report.sameExperienceCount,
    });
  }

  const record = await db.sameExperience.create({
    data: {
      reportId: report.id,
      clusterId: report.clusterId,
      reactionType,
      shortText,
      locationText,
      approxDate,
      clientIpHash: ipHash,
    },
  });

  // Increment report sameExperienceCount
  const updatedReport = await db.report.update({
    where: { id: report.id },
    data: {
      sameExperienceCount: { increment: 1 },
    },
    select: { sameExperienceCount: true },
  });

  // If connected to a cluster, update cluster affected count
  if (report.clusterId) {
    await db.issueCluster.update({
      where: { id: report.clusterId },
      data: {
        affectedCount: { increment: 1 },
      },
    });
  }

  return json({
    success: true,
    id: record.id,
    totalCount: updatedReport.sameExperienceCount,
  });
}
