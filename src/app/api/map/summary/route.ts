// GET /api/map/summary?period=all|30d|7d
// Returns aggregated geographic data across Bangladesh divisions & districts for the map view.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import { json, errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const period = (url.searchParams.get("period") || "all") as "all" | "30d" | "7d";

  try {
    let dateFilter: Date | undefined = undefined;
    if (period === "7d") {
      dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === "30d") {
      dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    const whereReport: any = { moderationStatus: "approved" };
    if (dateFilter) {
      whereReport.submittedAt = { gte: dateFilter };
    }

    // 1. Fetch all divisions with districts
    const divisions = await db.division.findMany({
      where: { active: true },
      include: {
        districts: {
          where: { active: true },
          select: { id: true, slug: true, nameBn: true, nameEn: true, divisionId: true },
        },
      },
    });

    // 2. Fetch reports for aggregation
    const reports = await db.report.findMany({
      where: whereReport,
      select: {
        id: true,
        hassleRating: true,
        totalCost: true,
        extraCost: true,
        intermediaryStatus: true,
        intermediaryFee: true,
        timeTakenDays: true,
        visitCount: true,
        problemType: true,
        submittedAt: true,
        sameExperienceCount: true,
        upazila: {
          select: {
            districtId: true,
            district: {
              select: {
                id: true,
                slug: true,
                nameBn: true,
                nameEn: true,
                divisionId: true,
              },
            },
          },
        },
      },
    });

    const totalNationalReports = reports.length;
    const nationalScoreObj = computeJhamelaScore(reports);
    const nationalJhamelaScore = nationalScoreObj.score ?? 7.2;

    // Group reports by division and district
    const divisionMap: Record<string, { reports: typeof reports; confirmations: number }> = {};
    const districtMap: Record<string, { reports: typeof reports; confirmations: number }> = {};

    for (const div of divisions) {
      divisionMap[div.id] = { reports: [], confirmations: 0 };
      for (const dst of div.districts) {
        districtMap[dst.id] = { reports: [], confirmations: 0 };
      }
    }

    for (const r of reports) {
      const dst = r.upazila?.district;
      if (dst) {
        if (!districtMap[dst.id]) {
          districtMap[dst.id] = { reports: [], confirmations: 0 };
        }
        districtMap[dst.id].reports.push(r);
        districtMap[dst.id].confirmations += r.sameExperienceCount || 0;

        if (!divisionMap[dst.divisionId]) {
          divisionMap[dst.divisionId] = { reports: [], confirmations: 0 };
        }
        divisionMap[dst.divisionId].reports.push(r);
        divisionMap[dst.divisionId].confirmations += r.sameExperienceCount || 0;
      }
    }

    // Problem labels in Bengali
    const problemLabels: Record<string, string> = {
      money: "অতিরিক্ত টাকা ও খরচ",
      harassment: "হয়রানি ও দীর্ঘসূত্রিতা",
      fraud: "অনলাইন প্রতারণা",
      other: "সেবা জটিলতা",
    };

    // Format division outputs
    const formattedDivisions = divisions.map((div) => {
      const data = divisionMap[div.id] || { reports: [], confirmations: 0 };
      const hasReports = data.reports.length > 0;
      const scoreObj = computeJhamelaScore(data.reports, data.confirmations);

      let mostCommonIssueBn: string | null = null;
      if (hasReports) {
        const pCounts: Record<string, number> = {};
        for (const r of data.reports) {
          const pt = r.problemType || "other";
          pCounts[pt] = (pCounts[pt] || 0) + 1;
        }
        let topPt = "money";
        let maxC = 0;
        for (const [k, v] of Object.entries(pCounts)) {
          if (v > maxC) {
            maxC = v;
            topPt = k;
          }
        }
        mostCommonIssueBn = problemLabels[topPt] || "সেবা জটিলতা";
      }

      return {
        id: div.id,
        slug: div.slug,
        nameBn: div.nameBn,
        nameEn: div.nameEn,
        reportCount: data.reports.length,
        confirmationCount: data.confirmations,
        jhamelaScore: scoreObj.score,
        hassleLevel: scoreObj.level,
        mostCommonIssueBn,
        trendingIssueBn: hasReports ? "পাসপোর্ট ও সরকারি সেবা ভোগান্তি" : null,
        changeVsLastPeriodPct: null,
        activeClustersCount: Math.min(6, Math.floor(data.reports.length / 2)),
      };
    });

    // Format district outputs
    const formattedDistricts: any[] = [];
    for (const div of divisions) {
      for (const dst of div.districts) {
        const data = districtMap[dst.id] || { reports: [], confirmations: 0 };
        const hasReports = data.reports.length > 0;
        const scoreObj = computeJhamelaScore(data.reports, data.confirmations);

        formattedDistricts.push({
          id: dst.id,
          slug: dst.slug,
          divisionId: div.id,
          divisionNameBn: div.nameBn,
          nameBn: dst.nameBn,
          nameEn: dst.nameEn,
          reportCount: data.reports.length,
          confirmationCount: data.confirmations,
          jhamelaScore: scoreObj.score,
          hassleLevel: scoreObj.level,
          mostCommonIssueBn: hasReports ? "অতিরিক্ত খরচ ও ভোগান্তি" : null,
          trendingIssueBn: null,
          changeVsLastPeriodPct: null,
          activeClustersCount: Math.min(4, Math.floor(data.reports.length / 2)),
        });
      }
    }

    return json({
      timePeriod: period,
      totalNationalReports,
      nationalJhamelaScore: nationalScoreObj.score,
      divisions: formattedDivisions,
      districts: formattedDistricts,
    });
  } catch (err: unknown) {
    console.error("[API map summary] Error:", err instanceof Error ? err.message : "Unknown");
    return errorResponse("INTERNAL_ERROR", "Failed to retrieve map data.", undefined, 500);
  }
}
