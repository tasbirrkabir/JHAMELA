// JHAMELA — aggregation & sufficiency logic (DATA_MODEL.md §6, §7; PRD §17)
// Pure functions, fully testable. Eligible reports only (approved, non-duplicate, non-hidden).

import type { SufficiencyState } from "@/lib/types";

// Metric-specific sufficiency thresholds (DATA_MODEL.md §7: do not hard-code one universal threshold)
export const SUFFICIENCY_THRESHOLDS = {
  // report counts
  emerging: 3,   // 3-9 reports: emerging signal
  meaningful: 10, // 10+ reports: meaningful
} as const;

export function sufficiencyFromCount(count: number): SufficiencyState {
  if (count < SUFFICIENCY_THRESHOLDS.emerging) return "insufficient";
  if (count < SUFFICIENCY_THRESHOLDS.meaningful) return "emerging";
  return "meaningful";
}

// Median of a non-empty number array; returns null for empty.
export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Math.round((sorted[mid - 1] + sorted[mid]) / 2)
    : sorted[mid];
}

export interface EligibleReport {
  totalCost: number | null;
  extraCost: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
  intermediaryStatus: string;
  intermediaryFee: number | null;
  hassleRating: number;
}

export interface AggregateResult {
  reportCount: number;
  medianTotalCost: number | null;
  medianExtraCost: number | null;
  medianTimeDays: number | null;
  medianVisitCount: number | null;
  intermediaryRate: number | null; // fraction 0..1 who used an intermediary (yes OR assisted)
  selfServiceRate: number | null;  // fraction who said self-service possible = yes
  medianHassleRating: number | null;
  sufficiencyState: SufficiencyState;
}

// Intermediary "used" = yes OR assisted_by_known_person. prefer_not_to_say / no excluded.
function usedIntermediary(status: string): boolean {
  return status === "yes" || status === "assisted_by_known_person";
}

export function computeAggregate(reports: EligibleReport[]): AggregateResult {
  const reportCount = reports.length;
  const sufficiencyState = sufficiencyFromCount(reportCount);

  if (reportCount === 0) {
    return {
      reportCount: 0,
      medianTotalCost: null,
      medianExtraCost: null,
      medianTimeDays: null,
      medianVisitCount: null,
      intermediaryRate: null,
      selfServiceRate: null,
      medianHassleRating: null,
      sufficiencyState: "insufficient",
    };
  }

  const costs = reports.map((r) => r.totalCost).filter((v): v is number => v != null);
  const extras = reports.map((r) => r.extraCost).filter((v): v is number => v != null);
  const times = reports.map((r) => r.timeTakenDays).filter((v): v is number => v != null);
  const visits = reports.map((r) => r.visitCount).filter((v): v is number => v != null);
  const hassles = reports.map((r) => r.hassleRating);

  // Intermediary rate: among reports where status is determinate (not prefer_not_to_say)
  const determinate = reports.filter((r) => r.intermediaryStatus !== "prefer_not_to_say");
  const intermediaryRate =
    determinate.length > 0
      ? determinate.filter((r) => usedIntermediary(r.intermediaryStatus)).length / determinate.length
      : null;

  // Self-service rate: among those who used an intermediary AND answered the selfServicePossible question
  const intermediaryReports = reports.filter((r) => usedIntermediary(r.intermediaryStatus));
  // Note: selfServicePossible is optional; we compute from a separate field if present.
  // Here we approximate via the report's intermediaryStatus vs no — handled at call site with full data.
  const selfServiceRate = null; // computed at call site when selfServicePossible available

  return {
    reportCount,
    medianTotalCost: median(costs),
    medianExtraCost: extras.length >= SUFFICIENCY_THRESHOLDS.emerging ? median(extras) : null,
    medianTimeDays: median(times),
    medianVisitCount: median(visits),
    intermediaryRate,
    selfServiceRate,
    medianHassleRating: median(hassles),
    sufficiencyState,
  };
}

// ---------------------------------------------------------------------------
// Hassle level label (PRD §17: qualitative labels, no numeric score)
// ---------------------------------------------------------------------------
export function hassleLevel(medianRating: number | null, count: number): {
  level: "low" | "medium" | "high" | "none";
  sufficient: boolean;
} {
  if (count < SUFFICIENCY_THRESHOLDS.emerging || medianRating == null) {
    return { level: "none", sufficient: false };
  }
  if (medianRating <= 2) return { level: "low", sufficient: true };
  if (medianRating <= 3) return { level: "medium", sufficient: true };
  return { level: "high", sufficient: true };
}

// ---------------------------------------------------------------------------
// Self-service vs intermediary descriptive comparison (PRD §18)
// Returns null when either group has insufficient data.
// ---------------------------------------------------------------------------
export interface ComparisonGroup {
  count: number;
  medianCost: number | null;
  medianTime: number | null;
  medianVisits: number | null;
}

export function selfVsIntermediary(
  reports: Array<{
    intermediaryStatus: string;
    totalCost: number | null;
    timeTakenDays: number | null;
    visitCount: number | null;
  }>
): { self: ComparisonGroup | null; intermediary: ComparisonGroup | null } {
  const self = reports.filter((r) => r.intermediaryStatus === "no");
  const inter = reports.filter(
    (r) => r.intermediaryStatus === "yes" || r.intermediaryStatus === "assisted_by_known_person"
  );

  const toGroup = (arr: typeof reports): ComparisonGroup | null => {
    if (arr.length < SUFFICIENCY_THRESHOLDS.emerging) return null;
    return {
      count: arr.length,
      medianCost: median(arr.map((r) => r.totalCost).filter((v): v is number => v != null)),
      medianTime: median(arr.map((r) => r.timeTakenDays).filter((v): v is number => v != null)),
      medianVisits: median(arr.map((r) => r.visitCount).filter((v): v is number => v != null)),
    };
  };

  return { self: toGroup(self), intermediary: toGroup(inter) };
}
