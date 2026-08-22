// JHAMELA — Trending ranking engine (src/lib/trending.ts)
// Pure, deterministic, testable ranking based on REAL approved report data.
//
// CONCEPT:
//   trendScore = (recent7Score * 0.60) + (recent30Score * 0.25) + (lifetimeScore * 0.15)
//
//   - recent7Score  : approved reports in the last 7 days (strongest signal — "trending NOW")
//   - recent30Score : approved reports in the last 30 days (secondary signal — sustained activity)
//   - lifetimeScore : total approved reports (baseline — overall popularity)
//
// NORMALIZATION:
//   Raw counts are NOT compared directly (a high-volume service would always dominate).
//   Each signal is normalized to 0..1 via log-scaling: log(1 + count) / log(1 + maxCount).
//   This lets a service with strong recent growth outrank a high-volume stagnant service,
//   while still capping the advantage so one or two reports can't dominate.
//
// MINIMUM EVIDENCE THRESHOLDS (anti-noise):
//   - < 3 lifetime approved reports → cannot receive strong trend ranking (trendState = "sparse")
//   - < 2 recent7 reports → no "surging" label (trendState stays "popular" or "sparse")
//   - When data is sparse overall, ranking falls back to lifetime volume then alphabetical.
//
// TREND STATES (transparent, user-facing):
//   - "surging"   : strong recent growth (≥2 reports in last 7d AND recent7 normalized ≥ 0.4)
//   - "trending"  : meaningful recent activity (≥2 reports in last 30d)
//   - "popular"   : meaningful lifetime volume but low recent activity
//   - "sparse"    : insufficient data (< 3 lifetime) — ranked last, no badge
//
// The numeric trendScore is internal — never shown to users. Users see the trendState
// label and real counts only.

export type TrendState = "surging" | "trending" | "popular" | "sparse";

export interface ServiceTrendInput {
  serviceId: string;
  lifetimeCount: number;   // total approved reports
  recent7Count: number;    // approved in last 7 days
  recent30Count: number;   // approved in last 30 days (includes recent7)
}

export interface ServiceTrendResult extends ServiceTrendInput {
  trendScore: number;      // internal 0..1 (normalized combined score)
  trendState: TrendState;  // user-facing label
  serviceNameBn?: string;
  serviceNameEn?: string;
  serviceSlug?: string;
  categorySlug?: string;
  categoryNameBn?: string;
  categoryNameEn?: string;
}

// Weights (sum to 1.0)
const W_RECENT7 = 0.60;
const W_RECENT30 = 0.25;
const W_LIFETIME = 0.15;

// Thresholds
const MIN_LIFETIME_FOR_TREND = 3;  // < 3 lifetime → sparse, no strong trend
const MIN_RECENT7_FOR_SURGE = 2;   // < 2 recent7 → no "surging" badge
const SURGE_NORMALIZED_THRESHOLD = 0.4; // recent7 normalized must reach this to be "surging"
const MIN_RECENT30_FOR_TRENDING = 2; // < 2 recent30 → not "trending"

// Log normalization: maps count → 0..1, dampening outliers.
// log(1 + count) / log(1 + max) — handles 0 cleanly (returns 0).
function logNormalize(count: number, max: number): number {
  if (max <= 0) return 0;
  return Math.log(1 + count) / Math.log(1 + max);
}

// Compute trend score + state for a single service, given the dataset maxima for normalization.
export function computeTrend(
  input: ServiceTrendInput,
  maxRecent7: number,
  maxRecent30: number,
  maxLifetime: number
): ServiceTrendResult {
  const recent7Score = logNormalize(input.recent7Count, maxRecent7);
  const recent30Score = logNormalize(input.recent30Count, maxRecent30);
  const lifetimeScore = logNormalize(input.lifetimeCount, maxLifetime);

  const trendScore =
    recent7Score * W_RECENT7 +
    recent30Score * W_RECENT30 +
    lifetimeScore * W_LIFETIME;

  // Determine trend state
  let trendState: TrendState;
  if (input.lifetimeCount < MIN_LIFETIME_FOR_TREND) {
    trendState = "sparse";
  } else if (
    input.recent7Count >= MIN_RECENT7_FOR_SURGE &&
    recent7Score >= SURGE_NORMALIZED_THRESHOLD
  ) {
    trendState = "surging";
  } else if (input.recent30Count >= MIN_RECENT30_FOR_TRENDING) {
    trendState = "trending";
  } else {
    trendState = "popular";
  }

  return { ...input, trendScore, trendState };
}

// Rank a set of services by trending score.
// Pure + deterministic. Returns sorted array (highest trendScore first).
// Tie-breaking: higher recent7Count → higher lifetimeCount → alphabetical by slug.
// Sparse services sink to the bottom but are still included (sorted by lifetime then alpha).
export function rankTrending(inputs: ServiceTrendInput[]): ServiceTrendResult[] {
  if (inputs.length === 0) return [];

  // Compute maxima for normalization (guard against all-zero)
  const maxRecent7 = Math.max(1, ...inputs.map((i) => i.recent7Count));
  const maxRecent30 = Math.max(1, ...inputs.map((i) => i.recent30Count));
  const maxLifetime = Math.max(1, ...inputs.map((i) => i.lifetimeCount));

  const scored = inputs.map((i) => computeTrend(i, maxRecent7, maxRecent30, maxLifetime));

  // Sort:
  // 1. sparse services last
  // 2. trendScore desc
  // 3. recent7Count desc (recency tiebreak)
  // 4. lifetimeCount desc (volume tiebreak)
  // 5. slug asc (stable alphabetical)
  scored.sort((a, b) => {
    if (a.trendState === "sparse" && b.trendState !== "sparse") return 1;
    if (b.trendState === "sparse" && a.trendState !== "sparse") return -1;
    if (a.trendScore !== b.trendScore) return b.trendScore - a.trendScore;
    if (a.recent7Count !== b.recent7Count) return b.recent7Count - a.recent7Count;
    if (a.lifetimeCount !== b.lifetimeCount) return b.lifetimeCount - a.lifetimeCount;
    return (a.serviceSlug ?? a.serviceId).localeCompare(b.serviceSlug ?? b.serviceId);
  });

  return scored;
}

// Filter: only services with at least 1 approved report are eligible for the trending list.
// (Zero-report services never appear — no fake cards.)
export function eligibleForTrending(inputs: ServiceTrendInput[]): ServiceTrendInput[] {
  return inputs.filter((i) => i.lifetimeCount > 0);
}
