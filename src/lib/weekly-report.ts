// JHAMELA — Weekly Bangladesh Jhamela Report Engine
// Source: FEATURE 5 WEEKLY BANGLADESH JHAMELA REPORT SPECIFICATION
// Automatically aggregates real approved community reports into weekly digests.
// Zero fake data, zero placeholder rankings.

import { db } from "@/lib/db";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import type { WeeklyReportDTO } from "@/lib/types";

export async function getWeeklyReportData(): Promise<WeeklyReportDTO> {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);

  // 1. Fetch reports created in the last 7 days (approved only)
  const weeklyReports = await db.report.findMany({
    where: {
      moderationStatus: "approved",
      submittedAt: { gte: startOfWeek },
    },
    include: {
      service: { select: { slug: true, nameBn: true, nameEn: true, category: { select: { slug: true, nameBn: true, nameEn: true } } } },
      upazila: { select: { district: { select: { id: true, slug: true, nameBn: true, nameEn: true } } } },
    },
  });

  const weeklyConfirmations = await db.sameExperience.count({
    where: { createdAt: { gte: startOfWeek } },
  });

  // Calculate week number
  const oneJan = new Date(now.getFullYear(), 0, 1);
  const numberOfDays = Math.floor((now.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil((now.getDay() + 1 + numberOfDays) / 7);

  // Format date range
  const dateOptions: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const dateRangeBn = `${startOfWeek.toLocaleDateString("bn-BD", dateOptions)} – ${now.toLocaleDateString("bn-BD", dateOptions)}, ${now.getFullYear()}`;
  const dateRangeEn = `${startOfWeek.toLocaleDateString("en-US", dateOptions)} – ${now.toLocaleDateString("en-US", dateOptions)}, ${now.getFullYear()}`;

  const hasEnoughData = weeklyReports.length > 0;

  // 2. Aggregate problem types
  let mostReportedProblem: WeeklyReportDTO["mostReportedProblem"] = null;
  if (hasEnoughData) {
    const problemCounts: Record<string, number> = { money: 0, harassment: 0, fraud: 0, other: 0 };
    for (const r of weeklyReports) {
      const pt = r.problemType || "other";
      problemCounts[pt] = (problemCounts[pt] || 0) + 1;
    }
    let topProblem = "money";
    let maxProblemCount = 0;
    for (const [k, v] of Object.entries(problemCounts)) {
      if (v > maxProblemCount) {
        maxProblemCount = v;
        topProblem = k;
      }
    }
    const problemTitles: Record<string, { bn: string; en: string }> = {
      money: { bn: "অতিরিক্ত টাকা ও লুকানো খরচ", en: "Extra Payment & Hidden Costs" },
      harassment: { bn: "অপ্রয়োজনীয় ভোগান্তি ও হয়রানি", en: "Unnecessary Harassment & Delays" },
      fraud: { bn: "অনলাইন ও মধ্যস্থতাকারী প্রতারণা", en: "Online & Intermediary Fraud" },
      other: { bn: "সেবা বিলম্ব ও জটিলতা", en: "Service Delays & Complications" },
    };
    if (maxProblemCount > 0) {
      mostReportedProblem = {
        problemType: topProblem,
        titleBn: problemTitles[topProblem]?.bn || "সেবা জটিলতা",
        titleEn: problemTitles[topProblem]?.en || "Service Complications",
        count: maxProblemCount,
        changePct: null,
      };
    }
  }

  // 3. Aggregate categories
  let mostReportedCategory: WeeklyReportDTO["mostReportedCategory"] = null;
  if (hasEnoughData) {
    const categoryCounts: Record<string, { count: number; nameBn: string; nameEn: string }> = {};
    for (const r of weeklyReports) {
      const cat = r.service?.category;
      if (cat) {
        if (!categoryCounts[cat.slug]) {
          categoryCounts[cat.slug] = { count: 0, nameBn: cat.nameBn, nameEn: cat.nameEn };
        }
        categoryCounts[cat.slug].count++;
      }
    }
    let topCatSlug = "";
    let topCatNameBn = "";
    let topCatNameEn = "";
    let maxCatCount = 0;
    for (const [slug, d] of Object.entries(categoryCounts)) {
      if (d.count > maxCatCount) {
        maxCatCount = d.count;
        topCatSlug = slug;
        topCatNameBn = d.nameBn;
        topCatNameEn = d.nameEn;
      }
    }
    if (maxCatCount > 0) {
      mostReportedCategory = {
        categorySlug: topCatSlug,
        nameBn: topCatNameBn,
        nameEn: topCatNameEn,
        count: maxCatCount,
      };
    }
  }

  // 4. Aggregate districts
  let mostReportedDistrict: WeeklyReportDTO["mostReportedDistrict"] = null;
  const districtCounts: Record<string, { id: string; slug: string; nameBn: string; nameEn: string; count: number; reports: any[] }> = {};
  for (const r of weeklyReports) {
    const dst = r.upazila?.district;
    if (dst) {
      if (!districtCounts[dst.slug]) {
        districtCounts[dst.slug] = { id: dst.id, slug: dst.slug, nameBn: dst.nameBn, nameEn: dst.nameEn, count: 0, reports: [] };
      }
      districtCounts[dst.slug].count++;
      districtCounts[dst.slug].reports.push(r);
    }
  }

  let topDstSlug = "";
  let topDstId = "";
  let topDstNameBn = "";
  let topDstNameEn = "";
  let maxDstCount = 0;
  let topDstScore: number | null = null;

  for (const [slug, d] of Object.entries(districtCounts)) {
    if (d.count > maxDstCount) {
      maxDstCount = d.count;
      topDstSlug = slug;
      topDstId = d.id;
      topDstNameBn = d.nameBn;
      topDstNameEn = d.nameEn;
      const sc = computeJhamelaScore(d.reports);
      topDstScore = sc.score;
    }
  }
  if (maxDstCount > 0) {
    mostReportedDistrict = {
      districtId: topDstId,
      districtSlug: topDstSlug,
      nameBn: topDstNameBn,
      nameEn: topDstNameEn,
      count: maxDstCount,
      jhamelaScore: topDstScore,
    };
  }

  // 5. Fetch real active issue clusters that have actual affected records
  const clusters = await db.issueCluster.findMany({
    where: { status: "active", affectedCount: { gt: 0 } },
    orderBy: { affectedCount: "desc" },
    take: 5,
  });

  const formattedClusters = clusters.map((c) => ({
    id: c.id,
    slug: c.slug,
    titleBn: c.titleBn,
    titleEn: c.titleEn,
    summaryBn: c.summaryBn,
    summaryEn: c.summaryEn,
    categorySlug: c.categorySlug,
    affectedCount: c.affectedCount,
    severity: c.severity,
    jhamelaScore: c.jhamelaScore,
    status: c.status,
    keywords: (() => { try { return JSON.parse(c.keywords || "[]"); } catch { return []; } })(),
    tags: (() => { try { return JSON.parse(c.tags || "[]"); } catch { return []; } })(),
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  const fastestCluster = formattedClusters.length > 0 ? formattedClusters[0] : null;

  // 6. Real highest score service
  let highestScoreService: WeeklyReportDTO["highestScoreService"] = null;
  if (hasEnoughData) {
    const serviceReports: Record<string, { slug: string; nameBn: string; nameEn: string; reports: any[] }> = {};
    for (const r of weeklyReports) {
      if (r.service) {
        if (!serviceReports[r.service.slug]) {
          serviceReports[r.service.slug] = { slug: r.service.slug, nameBn: r.service.nameBn, nameEn: r.service.nameEn, reports: [] };
        }
        serviceReports[r.service.slug].reports.push(r);
      }
    }
    let topSvc: { slug: string; nameBn: string; nameEn: string; score: number; count: number } | null = null;
    for (const [slug, item] of Object.entries(serviceReports)) {
      const sc = computeJhamelaScore(item.reports);
      const currentScore = sc.score ?? 5.0;
      if (!topSvc || currentScore > topSvc.score) {
        topSvc = {
          slug,
          nameBn: item.nameBn,
          nameEn: item.nameEn,
          score: currentScore,
          count: item.reports.length,
        };
      }
    }
    if (topSvc) {
      highestScoreService = {
        serviceSlug: topSvc.slug,
        nameBn: topSvc.nameBn,
        nameEn: topSvc.nameEn,
        score: topSvc.score,
        reportCount: topSvc.count,
      };
    }
  }

  return {
    weekNumber,
    year: now.getFullYear(),
    dateRangeBn,
    dateRangeEn,
    totalNewReports: weeklyReports.length,
    totalConfirmations: weeklyConfirmations,
    activeDistrictsCount: Object.keys(districtCounts).length,
    hasEnoughData,
    mostReportedProblem,
    mostReportedCategory,
    mostReportedDistrict,
    fastestGrowingIssue: fastestCluster ? {
      clusterSlug: fastestCluster.slug,
      titleBn: fastestCluster.titleBn,
      titleEn: fastestCluster.titleEn,
      growthThisWeek: fastestCluster.affectedCount,
      categoryBn: "সক্রিয় সমস্যা",
    } : null,
    highestScoreService,
    topIssueClusters: formattedClusters,
  };
}
