// GET /api/admin/stats — moderation dashboard statistics
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { errorResponse, json } from "@/lib/server-utils";
import { verifyAdmin, extractAdminCode } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  if (!verifyAdmin(extractAdminCode(req))) {
    return errorResponse("UNAUTHORIZED", "Access denied.", undefined, 401);
  }

  const total = await db.report.count();
  const pending = await db.report.count({ where: { moderationStatus: "pending" } });
  const approved = await db.report.count({ where: { moderationStatus: "approved" } });
  const rejected = await db.report.count({ where: { moderationStatus: "rejected" } });
  const hidden = await db.report.count({ where: { moderationStatus: "hidden" } });
  const needsReview = await db.report.count({ where: { moderationStatus: "needs_review" } });

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const today = await db.report.count({ where: { submittedAt: { gte: todayStart } } });

  return json({ total, pending, approved, rejected, hidden, needsReview, today });
}
