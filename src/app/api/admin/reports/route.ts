// GET /api/admin/reports?status=pending - moderation queue
// POST actions handled in [id]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { json, toReportDTO } from "@/lib/server-utils";
import { checkAdminAuth } from "@/lib/admin-auth";
import { MODERATION_STATUSES } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = checkAdminAuth(req);
  if (!auth.authorized) return auth.response!;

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
      serviceType: r.serviceType,
      serviceText: r.serviceText,
      locationType: r.locationType,
      locationText: r.locationText,
      userLink: r.userLink,
      moderatedAt: r.moderatedAt ? r.moderatedAt.toISOString() : null,
    })),
  });
}
