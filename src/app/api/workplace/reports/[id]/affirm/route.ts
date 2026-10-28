// POST /api/workplace/reports/[id]/affirm
// "This happened to me too" (আমিও এর শিকার) affirmation reaction.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "crypto";

export const dynamic = "force-dynamic";

function getClientIpHash(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "127.0.0.1";
  const salt = process.env.IP_HASH_SALT || "jhamela_salt_workplace_2026";
  return crypto.createHash("sha256").update(`${ip}:${salt}`).digest("hex");
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ ok: false, error: "Report ID is required" }, { status: 400 });
    }

    const report = await db.workplaceReport.findUnique({ where: { id } });
    if (!report || report.moderationStatus !== "approved") {
      return NextResponse.json({ ok: false, error: "রিপোর্টটি পাওয়া যায়নি" }, { status: 404 });
    }

    const clientIpHash = getClientIpHash(req);

    // Record vote in HelpfulnessVote table with targetType = "workplace_report"
    const existingVote = await db.helpfulnessVote.findUnique({
      where: {
        targetType_targetId_clientIpHash: {
          targetType: "workplace_report",
          targetId: report.id,
          clientIpHash,
        },
      },
    });

    if (existingVote) {
      return NextResponse.json({
        ok: true,
        alreadyAffirmed: true,
        count: report.sameExperienceCount,
      });
    }

    // Save vote & increment
    await db.$transaction([
      db.helpfulnessVote.create({
        data: {
          targetType: "workplace_report",
          targetId: report.id,
          isHelpful: true,
          clientIpHash,
        },
      }),
      db.workplaceReport.update({
        where: { id: report.id },
        data: {
          sameExperienceCount: { increment: 1 },
        },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      count: report.sameExperienceCount + 1,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "server_error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
