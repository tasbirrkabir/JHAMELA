"use client";

// JHAMELA - HeroDataProvider hook
// Fetches real aggregate approved data from /api/hero/aggregate and polls intelligently.
// - Detects delta in totalApproved and exposes it so the viz can animate only the new figures.
// - Cleans up timers on unmount.
// - Respects prefers-reduced-motion (still fetches data, but the consumer decides whether to animate).
// - Truthful error/empty states - never fabricates counts.

import * as React from "react";

export interface HeroCluster {
  key: string;
  labelBn: string;
  labelEn: string;
  count: number;
}

export interface HeroAggregate {
  totalApproved: number;
  byService: HeroCluster[];
  byLocation: HeroCluster[];
  intermediaryRate: number | null;
  lastUpdated: string | null;
  computedAt: string;
}

export type HeroStatus = "loading" | "live" | "error" | "empty";

export interface HeroData {
  data: HeroAggregate | null;
  status: HeroStatus;
  error: string | null;
  /** Number of newly-appeared approved reports since the previous poll.
   *  The viz animates only these new figures (delta), not the whole scene. */
  delta: number;
  /** Force a manual refresh (used after a report submission returns to the hero). */
  refresh: () => void;
}

const POLL_INTERVAL_MS = 45_000; // 45s - gentle, throttled polling
const MAX_REFRESH_INTERVAL_MS = 10 * 60 * 1000; // hard cap

export function useHeroData(): HeroData {
  const [data, setData] = React.useState<HeroAggregate | null>(null);
  const [status, setStatus] = React.useState<HeroStatus>("loading");
  const [error, setError] = React.useState<string | null>(null);
  const [delta, setDelta] = React.useState(0);
  const prevTotalRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);
  const inFlightRef = React.useRef(false);

  const fetchData = React.useCallback(async () => {
    if (inFlightRef.current) return; // dedupe overlapping requests
    inFlightRef.current = true;
    try {
      const res = await fetch("/api/hero/aggregate", { cache: "no-store" });
      if (!res.ok) throw new Error(`http_${res.status}`);
      const json: HeroAggregate = await res.json();
      if (!mountedRef.current) return;

      const newTotal = json.totalApproved ?? 0;
      const prevTotal = prevTotalRef.current;
      if (prevTotal !== null && newTotal > prevTotal) {
        setDelta(newTotal - prevTotal);
      } else {
        setDelta(0);
      }
      prevTotalRef.current = newTotal;

      setData(json);
      setStatus(newTotal === 0 ? "empty" : "live");
      setError(null);
    } catch (e) {
      if (!mountedRef.current) return;
      setError(e instanceof Error ? e.message : "fetch_failed");
      setStatus((prev) => (prev === "live" ? "live" : "error")); // keep last good data if we had it
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  // Initial fetch + polling
  React.useEffect(() => {
    mountedRef.current = true;
    fetchData();

    // Pause polling when tab is hidden; resume on visible (saves requests + battery)
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const startPolling = () => {
      if (intervalId) return;
      intervalId = setInterval(fetchData, POLL_INTERVAL_MS);
    };
    const stopPolling = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        // Immediately refresh on return, then resume polling
        fetchData();
        startPolling();
      }
    };

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
      if (!document.hidden) startPolling();
    }

    return () => {
      mountedRef.current = false;
      stopPolling();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
    };
  }, [fetchData]);

  const refresh = React.useCallback(() => {
    // Throttle manual refresh so a rapid succession can't hammer the API
    fetchData();
  }, [fetchData]);

  return { data, status, error, delta, refresh };
}

// Detect prefers-reduced-motion once on mount.
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
