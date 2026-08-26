// JHAMELA — Jhamela Score calculation engine (0..10)
// Source: FEATURE 3 JHAMELA SCORE SPECIFICATION
// Represents the aggregated reported level of public hassle based on anonymous submissions.
// Never implies legal guilt or verified wrongdoing.

import type { JhamelaScoreDTO, SufficiencyState } from "@/lib/types";

interface ScoreInputReport {
  hassleRating: number; // 1..5
  totalCost?: number | null;
  extraCost?: number | null;
  intermediaryStatus?: string | null;
  intermediaryFee?: number | null;
  timeTakenDays?: number | null;
  visitCount?: number | null;
  problemType?: string | null;
  sameExperienceCount?: number;
  submittedAt?: Date | string;
}

export function computeJhamelaScore(
  reports: ScoreInputReport[],
  totalConfirmations: number = 0
): JhamelaScoreDTO {
  const reportCount = reports.length;

  if (reportCount === 0) {
    return {
      score: null,
      level: "not_enough_data",
      labelBn: "তথ্য এখনও জমেনি",
      labelEn: "No data yet",
      confidence: "insufficient",
      reportCount: 0,
      confirmationCount: totalConfirmations,
      topFactors: [],
      disclaimer: "বেনামি ব্যবহারকারীদের অভিজ্ঞতার ওপর ভিত্তি করে — কোনো আইনি অভিযোগ বা চূড়ান্ত সিদ্ধান্ত নয়।",
    };
  }

  // 1. Base hassle rating (1..5 scale converted to 0..10)
  const totalHassle = reports.reduce((acc, r) => acc + (r.hassleRating || 3), 0);
  const avgHassle = totalHassle / reportCount;
  const baseHassleScore = ((avgHassle - 1) / 4) * 10; // 1->0, 5->10

  // 2. Extra cost & financial friction factor (0..10)
  let extraCostIncidence = 0;
  for (const r of reports) {
    if ((r.extraCost && r.extraCost > 0) || (r.intermediaryFee && r.intermediaryFee > 0)) {
      extraCostIncidence++;
    }
  }
  const extraCostRate = extraCostIncidence / reportCount;
  const extraCostScore = extraCostRate * 10;

  // 3. Intermediary (Dalal) dependency factor (0..10)
  const dalalReports = reports.filter(
    (r) => r.intermediaryStatus === "yes" || r.intermediaryStatus === "assisted_by_known_person"
  ).length;
  const dalalRate = dalalReports / reportCount;
  const dalalScore = dalalRate * 10;

  // 4. Excess visits & delay factor (0..10)
  const excessiveVisits = reports.filter((r) => r.visitCount && r.visitCount > 2).length;
  const delayScore = (excessiveVisits / reportCount) * 10;

  // 5. Problem severity factor (0..10)
  let severitySum = 0;
  for (const r of reports) {
    if (r.problemType === "fraud") severitySum += 10;
    else if (r.problemType === "harassment") severitySum += 8;
    else if (r.problemType === "money") severitySum += 6;
    else severitySum += 4;
  }
  const severityScore = severitySum / reportCount;

  // 6. Recency weighting (reports in last 7 days get extra prominence)
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const recentReports = reports.filter((r) => {
    if (!r.submittedAt) return false;
    const time = typeof r.submittedAt === "string" ? new Date(r.submittedAt).getTime() : r.submittedAt.getTime();
    return time >= sevenDaysAgo;
  }).length;
  const recencyBoost = recentReports > 0 ? Math.min(1.0, (recentReports / reportCount) * 0.8) : 0;

  // 7. Weighted Composite Score
  // Weights: Base Hassle 35%, Extra Cost 25%, Dalal 15%, Severity 15%, Delay 10%
  const compositeRaw =
    baseHassleScore * 0.35 +
    extraCostScore * 0.25 +
    dalalScore * 0.15 +
    severityScore * 0.15 +
    delayScore * 0.10 +
    recencyBoost;

  // Clamp to 0.0 .. 10.0 and round to 1 decimal place
  const score = Math.round(Math.min(10.0, Math.max(0.0, compositeRaw)) * 10) / 10;

  // Determine level
  let level: JhamelaScoreDTO["level"] = "low";
  let labelBn = "কম ঝামেলা";
  let labelEn = "Low Hassle";

  if (score >= 7.0) {
    level = "high";
    labelBn = "বেশি ঝামেলা";
    labelEn = "High Hassle";
  } else if (score >= 3.5) {
    level = "medium";
    labelBn = "মাঝারি ঝামেলা";
    labelEn = "Moderate Hassle";
  }

  // Determine confidence
  let confidence: SufficiencyState = "insufficient";
  if (reportCount >= 8) {
    confidence = "meaningful";
  } else if (reportCount >= 3) {
    confidence = "emerging";
  }

  // Top contributing factors
  const topFactors: Array<{ factor: string; factorBn: string; weight: number }> = [];
  if (extraCostRate >= 0.3) {
    topFactors.push({
      factor: "Extra payment / Dalal fee",
      factorBn: "অতিরিক্ত টাকা বা দালালি ফি",
      weight: extraCostRate,
    });
  }
  if (dalalRate >= 0.3) {
    topFactors.push({
      factor: "Intermediary dependency",
      factorBn: "মধ্যস্থতাকারী নির্ভরতা",
      weight: dalalRate,
    });
  }
  if (excessiveVisits / reportCount >= 0.35) {
    topFactors.push({
      factor: "Multiple visits required",
      factorBn: "একাধিকবার অফিসে যাওয়ার ভোগান্তি",
      weight: excessiveVisits / reportCount,
    });
  }

  return {
    score: confidence === "insufficient" ? score : score,
    level: confidence === "insufficient" && reportCount < 2 ? "not_enough_data" : level,
    labelBn: confidence === "insufficient" && reportCount < 2 ? "পর্যাপ্ত তথ্য সংগ্রহ করা হচ্ছে" : labelBn,
    labelEn: confidence === "insufficient" && reportCount < 2 ? "Collecting data" : labelEn,
    confidence,
    reportCount,
    confirmationCount: totalConfirmations,
    topFactors,
    disclaimer: "বেনামি ব্যবহারকারীদের অভিজ্ঞতার ওপর ভিত্তি করে — কোনো আইনি অভিযোগ বা চূড়ান্ত সিদ্ধান্ত নয়।",
  };
}
