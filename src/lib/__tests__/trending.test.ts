// JHAMELA - automated tests for the trending ranking engine (src/lib/trending.ts)
// Run with: bun test
// Covers: score calculation, normalization, recency weighting, minimum evidence threshold,
// surge detection, ranking order, ties, zero-report services, sparse dataset, new-report updates.

import { test, expect, describe } from "bun:test";
import {
  computeTrend,
  rankTrending,
  eligibleForTrending,
  type ServiceTrendInput,
} from "../trending";

describe("trending - eligibleForTrending", () => {
  test("excludes zero-report services", () => {
    const inputs: ServiceTrendInput[] = [
      { serviceId: "a", lifetimeCount: 5, recent7Count: 1, recent30Count: 2 },
      { serviceId: "b", lifetimeCount: 0, recent7Count: 0, recent30Count: 0 },
      { serviceId: "c", lifetimeCount: 3, recent7Count: 0, recent30Count: 0 },
    ];
    const eligible = eligibleForTrending(inputs);
    expect(eligible.length).toBe(2);
    expect(eligible.find((i) => i.serviceId === "b")).toBeUndefined();
  });
});

describe("trending - computeTrend", () => {
  test("sparse state for < 3 lifetime reports", () => {
    const r = computeTrend(
      { serviceId: "a", lifetimeCount: 2, recent7Count: 2, recent30Count: 2 },
      2, 2, 2
    );
    expect(r.trendState).toBe("sparse");
  });

  test("surging state when ≥2 recent7 AND normalized ≥ 0.4", () => {
    // maxRecent7 = 10, count = 8 → log(9)/log(11) ≈ 0.916 ≥ 0.4 → surging
    const r = computeTrend(
      { serviceId: "a", lifetimeCount: 10, recent7Count: 8, recent30Count: 9 },
      10, 10, 10
    );
    expect(r.trendState).toBe("surging");
  });

  test("trending state when ≥2 recent30 but low recent7", () => {
    // recent7 = 1 → not surging. recent30 = 3 → trending
    const r = computeTrend(
      { serviceId: "a", lifetimeCount: 10, recent7Count: 1, recent30Count: 3 },
      5, 5, 10
    );
    expect(r.trendState).toBe("trending");
  });

  test("popular state when meaningful lifetime but no recent activity", () => {
    const r = computeTrend(
      { serviceId: "a", lifetimeCount: 50, recent7Count: 0, recent30Count: 0 },
      5, 5, 50
    );
    expect(r.trendState).toBe("popular");
  });

  test("trendScore is between 0 and 1", () => {
    const r = computeTrend(
      { serviceId: "a", lifetimeCount: 100, recent7Count: 10, recent30Count: 30 },
      10, 30, 100
    );
    expect(r.trendScore).toBeGreaterThanOrEqual(0);
    expect(r.trendScore).toBeLessThanOrEqual(1);
  });
});

describe("trending - rankTrending recency weighting", () => {
  test("CASE 1: high recent growth outranks high lifetime volume", () => {
    // Service A: 100 lifetime, 5 recent7 - stagnant giant
    // Service B: 20 lifetime, 10 recent7 - surging underdog
    // B should outrank A because recent7 is weighted 0.60
    const inputs: ServiceTrendInput[] = [
      { serviceId: "A", lifetimeCount: 100, recent7Count: 5, recent30Count: 15 },
      { serviceId: "B", lifetimeCount: 20, recent7Count: 10, recent30Count: 12 },
    ];
    const ranked = rankTrending(inputs);
    expect(ranked[0].serviceId).toBe("B");
    expect(ranked[1].serviceId).toBe("A");
  });

  test("CASE 2: single-report service cannot dominate trending", () => {
    // C: 1 lifetime, 1 recent - must NOT rank above meaningful services
    const inputs: ServiceTrendInput[] = [
      { serviceId: "C", lifetimeCount: 1, recent7Count: 1, recent30Count: 1 },
      { serviceId: "D", lifetimeCount: 10, recent7Count: 2, recent30Count: 5 },
    ];
    const ranked = rankTrending(inputs);
    // C is sparse (< 3 lifetime), sinks to bottom
    expect(ranked[0].serviceId).toBe("D");
    expect(ranked[1].serviceId).toBe("C");
    expect(ranked[1].trendState).toBe("sparse");
  });

  test("CASE 3: stagnant high-volume service loses trend strength", () => {
    // D: 100 lifetime, 0 recent - popular but not trending
    const inputs: ServiceTrendInput[] = [
      { serviceId: "D", lifetimeCount: 100, recent7Count: 0, recent30Count: 0 },
      { serviceId: "E", lifetimeCount: 5, recent7Count: 3, recent30Count: 4 },
    ];
    const ranked = rankTrending(inputs);
    // E (surging) outranks D (popular, no recent activity)
    expect(ranked[0].serviceId).toBe("E");
    expect(ranked[0].trendState).toBe("surging");
    expect(ranked[1].serviceId).toBe("D");
    expect(ranked[1].trendState).toBe("popular");
  });

  test("CASE 4: new report updates ranking", () => {
    // Before: A has 5 recent7, B has 3 recent7 → A ranks first
    let inputs: ServiceTrendInput[] = [
      { serviceId: "A", lifetimeCount: 10, recent7Count: 5, recent30Count: 6 },
      { serviceId: "B", lifetimeCount: 8, recent7Count: 3, recent30Count: 4 },
    ];
    let ranked = rankTrending(inputs);
    expect(ranked[0].serviceId).toBe("A");

    // After: B gets +3 recent7 reports (now 6) → B should overtake A
    inputs = [
      { serviceId: "A", lifetimeCount: 10, recent7Count: 5, recent30Count: 6 },
      { serviceId: "B", lifetimeCount: 8, recent7Count: 6, recent30Count: 7 },
    ];
    ranked = rankTrending(inputs);
    expect(ranked[0].serviceId).toBe("B");
  });
});

describe("trending - ties and edge cases", () => {
  test("ties break by recent7 → lifetime → alphabetical slug", () => {
    const inputs: ServiceTrendInput[] = [
      { serviceId: "z", lifetimeCount: 5, recent7Count: 2, recent30Count: 3 },
      { serviceId: "a", lifetimeCount: 5, recent7Count: 2, recent30Count: 3 },
    ];
    const ranked = rankTrending(inputs);
    // Same score → same recent7 → same lifetime → alphabetical by serviceId
    expect(ranked[0].serviceId).toBe("a");
    expect(ranked[1].serviceId).toBe("z");
  });

  test("zero-report services excluded entirely from ranking", () => {
    const inputs: ServiceTrendInput[] = [
      { serviceId: "a", lifetimeCount: 0, recent7Count: 0, recent30Count: 0 },
      { serviceId: "b", lifetimeCount: 0, recent7Count: 0, recent30Count: 0 },
    ];
    const eligible = eligibleForTrending(inputs);
    const ranked = rankTrending(eligible);
    expect(ranked.length).toBe(0);
  });

  test("sparse dataset: all services < 3 lifetime → all sparse, ranked by lifetime then alpha", () => {
    const inputs: ServiceTrendInput[] = [
      { serviceId: "a", lifetimeCount: 2, recent7Count: 2, recent30Count: 2 },
      { serviceId: "b", lifetimeCount: 1, recent7Count: 1, recent30Count: 1 },
    ];
    const ranked = rankTrending(inputs);
    expect(ranked.length).toBe(2);
    expect(ranked.every((r) => r.trendState === "sparse")).toBe(true);
    // a (2 lifetime) ranks above b (1 lifetime)
    expect(ranked[0].serviceId).toBe("a");
  });

  test("empty input returns empty output", () => {
    expect(rankTrending([])).toEqual([]);
  });

  test("normalization prevents high-volume service from always dominating", () => {
    // G: 1000 lifetime, 0 recent - huge but stale
    // H: 5 lifetime, 5 recent7 - small but fully active
    const inputs: ServiceTrendInput[] = [
      { serviceId: "G", lifetimeCount: 1000, recent7Count: 0, recent30Count: 0 },
      { serviceId: "H", lifetimeCount: 5, recent7Count: 5, recent30Count: 5 },
    ];
    const ranked = rankTrending(inputs);
    // H should outrank G despite G having 200x more lifetime reports,
    // because H is surging and G is stagnant (log-normalization caps G's advantage)
    expect(ranked[0].serviceId).toBe("H");
    expect(ranked[0].trendState).toBe("surging");
    expect(ranked[1].serviceId).toBe("G");
    expect(ranked[1].trendState).toBe("popular");
  });
});
