// GET /api/admin/reports?status=pending — moderation queue
// POST actions handled in [id]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, json, toReportDTO } from "@/lib/server-utils";
import { verifyAdmin, extractAdminCode } from "@/lib/admin-auth";
import { MODERATION_STATUSES } from "@/lib/validation";

export async function GET(req: NextRequest) {
  if (!verifyAdmin(extractAdminCode(req))) {
    return errorResponse("UNAUTHORIZED", "Access denied.", undefined, 401);
  }

  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? "pending";
  const validStatus = (MODERATION_STATUSES as readonly string[]).includes(status) ? status : "pending";
  const limit = Math.min(100, Number(url.searchParams.get("limit") ?? 50));

  const reports = await db.report.findMany({
    where: validStatus === "all" ? undefined : { moderationStatus: validStatus },
    include: { service: true, location: true },
    orderBy: { submittedAt: "desc" },
    take: limit,
  });

  return json({
    reports: reports.map((r) => ({
      ...toReportDTO(r),
      moderationStatus: r.moderationStatus,
      riskScore: r.riskScore,
      riskFlags: JSON.parse(r.riskFlags || "[]") as string[],
      // Manual / "Other" entry fields (for moderator review)
      serviceType: r.serviceType,
      serviceText: r.serviceText,
      locationType: r.locationType,
      locationText: r.locationText,
      submittedAt: r.submittedAt.toISOString(),
      moderatedAt: r.moderatedAt ? r.moderatedAt.toISOString() : null,
    })),
  });
}
