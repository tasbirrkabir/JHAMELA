// JHAMELA - Workplace Aggregation & k-Anonymity Engine
// Source: docs/workplace-experiences/workplace-experiences-trust-and-safety.md

export interface WorkplaceReportRecord {
  id: string;
  companyId: string;
  employmentStatus: string;
  department: string;
  tenureRange: string;
  primaryReason: string;
  salaryDelayed: boolean;
  salaryDelayDays: number | null;
  forcedUnpaidOvertime: boolean;
  bondOrCheckRequired: boolean;
  releaseLetterDisputed: boolean;
  verbalAbuseOrHarassment: boolean;
  whatHappened: string;
  wishIKnew: string | null;
  sameExperienceCount: number;
  submittedAt: Date;
}

export interface ExitReasonStat {
  reason: string;
  count: number;
  percentage: number;
}

export interface CompanyScorecardDTO {
  totalReports: number;
  salaryDelayRate: number; // percentage (0-100)
  avgSalaryDelayDays: number; // average among delayed
  overtimeRate: number; // percentage (0-100)
  bondTrapRate: number; // percentage (0-100)
  releaseDisputeRate: number; // percentage (0-100)
  verbalAbuseRate: number; // percentage (0-100)
  topExitReasons: ExitReasonStat[];
}

export interface GatedStoryDTO {
  id: string;
  employmentStatus: string;
  department: string;
  tenureRange: string;
  primaryReason: string;
  salaryDelayed: boolean;
  forcedUnpaidOvertime: boolean;
  bondOrCheckRequired: boolean;
  releaseLetterDisputed: boolean;
  verbalAbuseOrHarassment: boolean;
  whatHappened: string | null; // null if k-anonymity gated
  wishIKnew: string | null; // null if k-anonymity gated
  sameExperienceCount: number;
  submittedAt: Date;
}

export interface GatedScorecardResult {
  scorecard: CompanyScorecardDTO;
  isGated: boolean;
  requiredCount: number;
  currentCount: number;
  stories: GatedStoryDTO[];
}

/**
 * Computes company-level friction metrics and exit reason distributions
 * across a set of approved workplace reports.
 */
export function computeCompanyScorecard(
  reports: WorkplaceReportRecord[]
): CompanyScorecardDTO {
  const total = reports.length;
  if (total === 0) {
    return {
      totalReports: 0,
      salaryDelayRate: 0,
      avgSalaryDelayDays: 0,
      overtimeRate: 0,
      bondTrapRate: 0,
      releaseDisputeRate: 0,
      verbalAbuseRate: 0,
      topExitReasons: [],
    };
  }

  let salaryDelayCount = 0;
  let totalDelayDays = 0;
  let delayedReportsWithDays = 0;
  let overtimeCount = 0;
  let bondCount = 0;
  let releaseDisputeCount = 0;
  let verbalAbuseCount = 0;

  const reasonCounts: Record<string, number> = {};

  for (const r of reports) {
    if (r.salaryDelayed) {
      salaryDelayCount++;
      if (r.salaryDelayDays && r.salaryDelayDays > 0) {
        totalDelayDays += r.salaryDelayDays;
        delayedReportsWithDays++;
      }
    }
    if (r.forcedUnpaidOvertime) overtimeCount++;
    if (r.bondOrCheckRequired) bondCount++;
    if (r.releaseLetterDisputed) releaseDisputeCount++;
    if (r.verbalAbuseOrHarassment) verbalAbuseCount++;

    reasonCounts[r.primaryReason] = (reasonCounts[r.primaryReason] || 0) + 1;
  }

  const topExitReasons: ExitReasonStat[] = Object.entries(reasonCounts)
    .map(([reason, count]) => ({
      reason,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  const avgSalaryDelayDays =
    delayedReportsWithDays > 0
      ? Math.round(totalDelayDays / delayedReportsWithDays)
      : 0;

  return {
    totalReports: total,
    salaryDelayRate: Math.round((salaryDelayCount / total) * 100),
    avgSalaryDelayDays,
    overtimeRate: Math.round((overtimeCount / total) * 100),
    bondTrapRate: Math.round((bondCount / total) * 100),
    releaseDisputeRate: Math.round((releaseDisputeCount / total) * 100),
    verbalAbuseRate: Math.round((verbalAbuseCount / total) * 100),
    topExitReasons,
  };
}

/**
 * Enforces the k-anonymity privacy gate.
 * If total reports for a company are below threshold (default 3),
 * individual story texts are withheld to prevent small-team re-identification.
 */
export function applyKAnonymityGate(
  scorecard: CompanyScorecardDTO,
  reports: WorkplaceReportRecord[],
  threshold = 3
): GatedScorecardResult {
  const isGated = reports.length < threshold;

  const stories: GatedStoryDTO[] = reports.map((r) => ({
    id: r.id,
    employmentStatus: r.employmentStatus,
    department: r.department,
    tenureRange: r.tenureRange,
    primaryReason: r.primaryReason,
    salaryDelayed: r.salaryDelayed,
    forcedUnpaidOvertime: r.forcedUnpaidOvertime,
    bondOrCheckRequired: r.bondOrCheckRequired,
    releaseLetterDisputed: r.releaseLetterDisputed,
    verbalAbuseOrHarassment: r.verbalAbuseOrHarassment,
    whatHappened: isGated ? null : r.whatHappened,
    wishIKnew: isGated ? null : r.wishIKnew,
    sameExperienceCount: r.sameExperienceCount,
    submittedAt: r.submittedAt,
  }));

  return {
    scorecard,
    isGated,
    requiredCount: threshold,
    currentCount: reports.length,
    stories,
  };
}
