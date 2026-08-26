// JHAMELA — Weekly Bangladesh Jhamela Report Engine
// 100% data-driven from real approved reports over a rolling 7-day window.
// Zero fake data, zero mock statistics, zero unlinked demo clusters.

import { db } from "@/lib/db";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import type { WeeklyReportDTO } from "@/lib/types";

export async function getWeeklyReportData(referenceTime: Date = new Date()): Promise<WeeklyReportDTO> {
  const currentEnd = referenceTime;
  const currentStart = new Date(currentEnd.getTime() - 7 * 24 * 60 * 60 * 1000);
  const previousEnd = currentStart;
  const previousStart = new Date(currentStart.getTime() - 7 * 24 * 60 * 60 * 1000);

  // 1. Fetch real approved reports in the current rolling 7-day window
  const currentReports = await db.report.findMany({
    where: {
      moderationStatus: "approved",
      submittedAt: { gte: currentStart, lte: currentEnd },
    },
    include: {
      service: {
        select: {
          id: true,
          slug: true,
          nameBn: true,
          nameEn: true,
          category: {
            select: {
              id: true,
              slug: true,
              nameBn: true,
              nameEn: true,
            },
          },
        },
      },
      upazila: {
        select: {
          id: true,
          nameBn: true,
          nameEn: true,
          districtId: true,
          district: {
            select: {
              id: true,
              slug: true,
              nameBn: true,
              nameEn: true,
              divisionId: true,
              division: {
                select: {
                  id: true,
                  nameBn: true,
                  nameEn: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  // 2. Fetch real approved reports in the previous 7-day window (for comparative growth)
  const previousReports = await db.report.findMany({
    where: {
      moderationStatus: "approved",
      submittedAt: { gte: previousStart, lt: currentStart },
    },
    include: {
      service: {
        select: {
          id: true,
          slug: true,
          nameBn: true,
          nameEn: true,
          category: { select: { slug: true } },
        },
      },
    },
  });

  // 3. Confirmations within the rolling 7-day window
  const confirmationsCount = await db.sameExperience.count({
    where: { createdAt: { gte: currentStart, lte: currentEnd } },
  });
  const sumReportConfirmations = currentReports.reduce((sum, r) => sum + (r.sameExperienceCount || 0), 0);
  const totalConfirmations = Math.max(confirmationsCount, sumReportConfirmations);

  // 4. Dynamic rolling date labels
  const dateOptions: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const dateRangeBn = `${currentStart.toLocaleDateString("bn-BD", dateOptions)} – ${currentEnd.toLocaleDateString("bn-BD", dateOptions)}, ${currentEnd.getFullYear()}`;
  const dateRangeEn = `${currentStart.toLocaleDateString("en-US", dateOptions)} – ${currentEnd.toLocaleDateString("en-US", dateOptions)}, ${currentEnd.getFullYear()}`;

  // Week number calculation
  const oneJan = new Date(currentEnd.getFullYear(), 0, 1);
  const numberOfDays = Math.floor((currentEnd.getTime() - oneJan.getTime()) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil((currentEnd.getDay() + 1 + numberOfDays) / 7);

  const hasEnoughData = currentReports.length > 0;

  // 5. Most Reported Problem / Topic (derived 100% from actual reports)
  let mostReportedProblem: WeeklyReportDTO["mostReportedProblem"] = null;
  if (hasEnoughData) {
    const problemCounts: Record<string, { count: number; titleBn: string; titleEn: string }> = {};

    for (const r of currentReports) {
      let key = r.problemType;
      let titleBn = "সেবা বিলম্ব ও ভোগান্তি";
      let titleEn = "Service Delay & Friction";

      if (key === "money") {
        titleBn = "অতিরিক্ত টাকা ও লুকানো খরচ";
        titleEn = "Extra Payment & Hidden Costs";
      } else if (key === "harassment") {
        titleBn = "অপ্রয়োজনীয় ভোগান্তি ও হয়রানি";
        titleEn = "Unnecessary Harassment & Delays";
      } else if (key === "fraud") {
        titleBn = "অনলাইন ও মধ্যস্থতাকারী প্রতারণা";
        titleEn = "Online & Intermediary Fraud";
      } else if (key === "other") {
        titleBn = "সেবা বিলম্ব ও জটিলতা";
        titleEn = "Service Delays & Complications";
      } else {
        // When problemType is not explicitly set, infer topic from actual report details
        if (r.intermediaryStatus === "yes") {
          key = "intermediary";
          titleBn = "দালাল ও মধ্যস্থতাকারী নির্ভরতা";
          titleEn = "Broker & Intermediary Dependency";
        } else if (r.service) {
          key = `service_${r.service.slug}`;
          titleBn = `${r.service.nameBn} সংক্রান্ত অভিজ্ঞতা`;
          titleEn = `${r.service.nameEn} Experience`;
        } else {
          key = "general";
          titleBn = "নাগরিক সেবা ভোগান্তি";
          titleEn = "Public Service Friction";
        }
      }

      if (!problemCounts[key]) {
        problemCounts[key] = { count: 0, titleBn, titleEn };
      }
      problemCounts[key].count++;
    }

    let topProblemKey = "";
    let topProblemData = { count: 0, titleBn: "", titleEn: "" };
    for (const [k, v] of Object.entries(problemCounts)) {
      if (v.count > topProblemData.count) {
        topProblemKey = k;
        topProblemData = v;
      }
    }

    if (topProblemData.count > 0) {
      mostReportedProblem = {
        problemType: topProblemKey,
        titleBn: topProblemData.titleBn,
        titleEn: topProblemData.titleEn,
        count: topProblemData.count,
        changePct: null,
      };
    }
  }

  // 6. Top Service Category (derived from actual reports)
  let mostReportedCategory: WeeklyReportDTO["mostReportedCategory"] = null;
  if (hasEnoughData) {
    const categoryCounts: Record<string, { count: number; nameBn: string; nameEn: string }> = {};

    for (const r of currentReports) {
      const cat = r.service?.category;
      if (cat) {
        if (!categoryCounts[cat.slug]) {
          categoryCounts[cat.slug] = { count: 0, nameBn: cat.nameBn, nameEn: cat.nameEn };
        }
        categoryCounts[cat.slug].count++;
      }
    }

    let topCatSlug = "";
    let topCatData = { count: 0, nameBn: "", nameEn: "" };
    for (const [slug, data] of Object.entries(categoryCounts)) {
      if (data.count > topCatData.count) {
        topCatSlug = slug;
        topCatData = data;
      }
    }

    if (topCatData.count > 0) {
      mostReportedCategory = {
        categorySlug: topCatSlug,
        nameBn: topCatData.nameBn,
        nameEn: topCatData.nameEn,
        count: topCatData.count,
      };
    }
  }

  // 7. Most Reported District (derived from actual reports with location)
  let mostReportedDistrict: WeeklyReportDTO["mostReportedDistrict"] = null;
  const districtCounts: Record<string, { id: string; slug: string; nameBn: string; nameEn: string; count: number; reports: typeof currentReports }> = {};

  for (const r of currentReports) {
    const dst = r.upazila?.district;
    if (dst) {
      if (!districtCounts[dst.slug]) {
        districtCounts[dst.slug] = {
          id: dst.id,
          slug: dst.slug,
          nameBn: dst.nameBn,
          nameEn: dst.nameEn,
          count: 0,
          reports: [],
        };
      }
      districtCounts[dst.slug].count++;
      districtCounts[dst.slug].reports.push(r);
    }
  }

  let topDstSlug = "";
  let topDstData = { id: "", slug: "", nameBn: "", nameEn: "", count: 0, reports: [] as typeof currentReports };
  for (const [slug, data] of Object.entries(districtCounts)) {
    if (data.count > topDstData.count) {
      topDstSlug = slug;
      topDstData = data;
    }
  }

  if (topDstData.count > 0) {
    const dstScore = computeJhamelaScore(topDstData.reports);
    mostReportedDistrict = {
      districtId: topDstData.id,
      districtSlug: topDstSlug,
      nameBn: topDstData.nameBn,
      nameEn: topDstData.nameEn,
      count: topDstData.count,
      jhamelaScore: dstScore.score,
    };
  }

  // 8. Fastest Growing Issue — strictly data-driven with comparative volume & threshold
  // Requires at least 3 reports in current period for an issue AND positive growth over previous period.
  let fastestGrowingIssue: WeeklyReportDTO["fastestGrowingIssue"] = null;

  if (currentReports.length >= 3) {
    const currentServiceCounts: Record<string, { count: number; nameBn: string; nameEn: string; categoryBn: string }> = {};
    for (const r of currentReports) {
      if (r.service) {
        if (!currentServiceCounts[r.service.slug]) {
          currentServiceCounts[r.service.slug] = {
            count: 0,
            nameBn: r.service.nameBn,
            nameEn: r.service.nameEn,
            categoryBn: r.service.category?.nameBn || "সরকারি সেবা",
          };
        }
        currentServiceCounts[r.service.slug].count++;
      }
    }

    const prevServiceCounts: Record<string, number> = {};
    for (const r of previousReports) {
      if (r.service) {
        prevServiceCounts[r.service.slug] = (prevServiceCounts[r.service.slug] || 0) + 1;
      }
    }

    let topGrowthSlug = "";
    let maxGrowth = 0;
    let topGrowthDetails = { nameBn: "", nameEn: "", categoryBn: "" };

    for (const [slug, data] of Object.entries(currentServiceCounts)) {
      if (data.count >= 3) {
        const prev = prevServiceCounts[slug] || 0;
        const growth = data.count - prev;
        if (growth > maxGrowth) {
          maxGrowth = growth;
          topGrowthSlug = slug;
          topGrowthDetails = data;
        }
      }
    }

    if (maxGrowth > 0) {
      fastestGrowingIssue = {
        clusterSlug: topGrowthSlug,
        titleBn: topGrowthDetails.nameBn,
        titleEn: topGrowthDetails.nameEn,
        growthThisWeek: maxGrowth,
        categoryBn: topGrowthDetails.categoryBn,
      };
    }
  }

  // 9. Highest Score Service (derived from actual reports)
  let highestScoreService: WeeklyReportDTO["highestScoreService"] = null;
  if (hasEnoughData) {
    const serviceMap: Record<string, { nameBn: string; nameEn: string; reports: typeof currentReports }> = {};
    for (const r of currentReports) {
      if (r.service) {
        if (!serviceMap[r.service.slug]) {
          serviceMap[r.service.slug] = { nameBn: r.service.nameBn, nameEn: r.service.nameEn, reports: [] };
        }
        serviceMap[r.service.slug].reports.push(r);
      }
    }

    let topScoreSvc: { slug: string; nameBn: string; nameEn: string; score: number; count: number } | null = null;
    for (const [slug, item] of Object.entries(serviceMap)) {
      const sc = computeJhamelaScore(item.reports);
      const score = sc.score ?? 5.0;
      if (!topScoreSvc || score > topScoreSvc.score) {
        topScoreSvc = {
          slug,
          nameBn: item.nameBn,
          nameEn: item.nameEn,
          score,
          count: item.reports.length,
        };
      }
    }

    if (topScoreSvc) {
      highestScoreService = {
        serviceSlug: topScoreSvc.slug,
        nameBn: topScoreSvc.nameBn,
        nameEn: topScoreSvc.nameEn,
        score: topScoreSvc.score,
        reportCount: topScoreSvc.count,
      };
    }
  }

  return {
    weekNumber,
    year: currentEnd.getFullYear(),
    dateRangeBn,
    dateRangeEn,
    totalNewReports: currentReports.length,
    totalConfirmations,
    activeDistrictsCount: Object.keys(districtCounts).length,
    hasEnoughData,
    mostReportedProblem,
    mostReportedCategory,
    mostReportedDistrict,
    fastestGrowingIssue,
    highestScoreService,
    topIssueClusters: [],
  };
}
