import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const adminCode = process.env.ADMIN_CODE;
  const authHeader = req.headers.get("authorization");

  if (adminCode && authHeader !== `Bearer ${adminCode}`) {
    const { searchParams } = new URL(req.url);
    const codeParam = searchParams.get("adminCode");
    if (codeParam !== adminCode) {
      return errorResponse("UNAUTHORIZED", "Unauthorized", undefined, 401);
    }
  }

  const updates = await db.reportUpdate.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      report: {
        select: {
          id: true,
          serviceText: true,
          service: { select: { nameBn: true, nameEn: true } },
          upazila: {
            select: {
              nameBn: true,
              district: { select: { nameBn: true } },
            },
          },
        },
      },
    },
    take: 50,
  });

  return NextResponse.json({
    updates: updates.map((u) => ({
      id: u.id,
      reportId: u.reportId,
      updateType: u.updateType,
      updateText: u.updateText,
      additionalCost: u.additionalCost,
      additionalDays: u.additionalDays,
      moderationStatus: u.moderationStatus,
      riskScore: u.riskScore,
      riskFlags: u.riskFlags,
      createdAt: u.createdAt.toISOString(),
      reportSummary: u.report.service?.nameBn || u.report.serviceText || "সেবা",
      locationSummary: u.report.upazila ? `${u.report.upazila.district?.nameBn} → ${u.report.upazila.nameBn}` : "অনুল্লেখিত এলাকা",
    })),
  });
}
