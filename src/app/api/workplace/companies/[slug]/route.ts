// GET /api/workplace/companies/[slug]
// Returns employer profile, friction scorecard, and k-anonymity gated stories.

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  computeCompanyScorecard,
  applyKAnonymityGate,
  type WorkplaceReportRecord,
} from "@/lib/workplace-aggregation";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug) {
      return NextResponse.json({ ok: false, error: "Slug is required" }, { status: 400 });
    }

    const company = await db.company.findUnique({
      where: { slug },
      include: {
        officialResponse: {
          where: { active: true },
          select: {
            statementText: true,
            createdAt: true,
          },
        },
      },
    });

    if (!company || !company.active) {
      return NextResponse.json({ ok: false, error: "Company not found" }, { status: 404 });
    }

    // Fetch approved reports
    const rawReports = await db.workplaceReport.findMany({
      where: {
        companyId: company.id,
        moderationStatus: "approved",
      },
      orderBy: { submittedAt: "desc" },
    });

    const reportRecords: WorkplaceReportRecord[] = rawReports.map((r) => ({
      id: r.id,
      companyId: r.companyId,
      employmentStatus: r.employmentStatus,
      department: r.department,
      tenureRange: r.tenureRange,
      primaryReason: r.primaryReason,
      salaryDelayed: r.salaryDelayed,
      salaryDelayDays: r.salaryDelayDays,
      forcedUnpaidOvertime: r.forcedUnpaidOvertime,
      bondOrCheckRequired: r.bondOrCheckRequired,
      releaseLetterDisputed: r.releaseLetterDisputed,
      verbalAbuseOrHarassment: r.verbalAbuseOrHarassment,
      whatHappened: r.whatHappened,
      wishIKnew: r.wishIKnew,
      sameExperienceCount: r.sameExperienceCount,
      submittedAt: r.submittedAt,
    }));

    const rawScorecard = computeCompanyScorecard(reportRecords);
    const gatedResult = applyKAnonymityGate(rawScorecard, reportRecords, 3);

    return NextResponse.json({
      ok: true,
      company: {
        id: company.id,
        slug: company.slug,
        nameBn: company.nameBn,
        nameEn: company.nameEn,
        industry: company.industry,
        city: company.city,
        websiteUrl: company.websiteUrl,
        officialResponse: company.officialResponse?.statementText || null,
        officialResponseDate: company.officialResponse?.createdAt || null,
      },
      scorecard: gatedResult.scorecard,
      isGated: gatedResult.isGated,
      requiredCount: gatedResult.requiredCount,
      currentCount: gatedResult.currentCount,
      stories: gatedResult.stories,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "server_error";
    console.error("[Workplace Company Profile API] Error:", msg);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
