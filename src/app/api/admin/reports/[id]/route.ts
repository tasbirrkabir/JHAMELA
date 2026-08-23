// GET & POST /api/admin/reports/[id]
// GET: Fetch a single report's admin details
// POST: Moderation action (approve, reject, hide, needs_review)
// All actions create an append-only ModerationEvent (DATA_MODEL.md, ARCHITECTURE.md §11)

import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, json, toReportDTO } from "@/lib/server-utils";
import { checkAdminAuth } from "@/lib/admin-auth";
import { moderationActionSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ACTION_TO_STATUS: Record<string, string> = {
  approve: "approved",
  reject: "rejected",
  hide: "hidden",
  needs_review: "needs_review",
};

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = checkAdminAuth(req);
  if (!auth.authorized) return auth.response!;

  const { id } = await params;
  const report = await db.report.findUnique({
    where: { id },
    include: { service: true, location: true },
  });

  if (!report) {
    return errorResponse("NOT_FOUND", "Report not found.", undefined, 404);
  }

  return json({
    report: {
      ...toReportDTO(report),
      moderationStatus: report.moderationStatus,
      riskScore: report.riskScore,
      riskFlags: JSON.parse(report.riskFlags || "[]") as string[],
      serviceType: report.serviceType,
      serviceText: report.serviceText,
      locationType: report.locationType,
      locationText: report.locationText,
      userLink: report.userLink,
      moderatedAt: report.moderatedAt ? report.moderatedAt.toISOString() : null,
    },
  });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = checkAdminAuth(req);
  if (!auth.authorized) return auth.response!;

  const { id } = await params;
  const url = new URL(req.url);
  const action = url.searchParams.get("action");

  const parsed = moderationActionSchema.safeParse({
    action,
    reasonCode: url.searchParams.get("reasonCode") || undefined,
    note: url.searchParams.get("note") || undefined,
  });
  if (!parsed.success) {
    return errorResponse("VALIDATION_ERROR", "Invalid action.", parsed.error.flatten().fieldErrors as Record<string, string>);
  }

  const report = await db.report.findUnique({ where: { id } });
  if (!report) return errorResponse("NOT_FOUND", "Report not found.", undefined, 404);

  const toStatus = ACTION_TO_STATUS[parsed.data.action];
  if (report.moderationStatus === toStatus) {
    return json({ id: report.id, status: report.moderationStatus, message: "no_change" });
  }

  const fromStatus = report.moderationStatus;
  await db.report.update({
    where: { id },
    data: {
      moderationStatus: toStatus,
      moderatedAt: new Date(),
    },
  });

  await db.moderationEvent.create({
    data: {
      reportId: report.id,
      actorId: "admin",
      fromStatus,
      toStatus,
      reasonCode: parsed.data.reasonCode ?? null,
      note: parsed.data.note ?? null,
    },
  });

  return json({ id: report.id, status: toStatus, message: "updated" });
}
