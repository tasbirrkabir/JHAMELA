"use client";

// JHAMELA — BangladeshExperienceViz
// A living SVG visualization of JHAMELA's real approved-report data.
// Concept: individual experiences (red crowd figures) → collective data → Bangladesh picture.
//
// DATA-DRIVEN (no hardcoded fake numbers):
//   - total figures = min(maxFigures, totalApproved) — each represents a real approved report
//   - figure positions = seeded/jittered inside the Bangladesh silhouette polygon
//   - cluster highlights = byLocation clusters (hover/focus → tooltip with real count)
//
// ANIMATION (GPU-friendly, transform/opacity only):
//   - On mount: figures fade/scale in sequentially (~2.5–4s)
//   - On delta (new approved reports): only the new figures animate in (~600–1200ms)
//   - Idle: subtle breathing drift
//   - prefers-reduced-motion: static final state, no movement
//
// STATES:
//   - loading: faint silhouette + spinner text
//   - empty (0 reports): faint outline + "তথ্য জমা হচ্ছে..." message
//   - error: faint outline + "তথ্য এখন পাওয়া যাচ্ছে না." message
//   - live: full visualization with real counts
//
// The Bangladesh silhouette is a DATA VISUALIZATION, NOT the official logo.
// The official logo (jhamela-mark.svg) is used separately in the header/footer/metadata.

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import type { HeroAggregate, HeroCluster } from "@/components/jhamela/hero-data-provider";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";
import { toBnDigits } from "@/components/jhamela/ui-primitives";

// ---------------------------------------------------------------------------
// Bangladesh silhouette — simplified, recognizable landmass in a 400x420 viewBox.
// Bangladesh's characteristic shape: wide north, NW notch (Rajshahi/Dinajpur inset),
// eastern bulge (Sylhet/Mymensingh), SE tapering (Cox's Bazar/Chittagong tip),
// south coast curve (Bay of Bengal).
// (This is a data-viz abstraction, not a geographic survey.)
// ---------------------------------------------------------------------------
const BANGLADESH_PATH =
  "M 100,90 L 95,75 L 130,65 L 175,55 L 230,55 L 275,65 L 300,55 L 320,70 L 315,100 L 305,130 L 325,165 L 345,195 L 355,230 L 360,260 L 350,290 L 330,305 L 305,295 L 285,315 L 255,340 L 220,355 L 180,358 L 140,350 L 105,330 L 80,300 L 68,265 L 62,230 L 60,195 L 68,155 L 78,120 L 88,100 Z";

// Seeded PRNG (mulberry32) so figure positions are stable between renders
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Approximate bounding box of the silhouette path for point generation
const SILHOUETTE_BOUNDS = { minX: 60, maxX: 360, minY: 55, maxY: 358 };

// Point-in-polygon test (ray casting)
function pointInPolygon(x: number, y: number, poly: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Bangladesh silhouette as polygon points (matches BANGLADESH_PATH)
const SILHOUETTE_POLY: number[][] = [
  [100, 90], [95, 75], [130, 65], [175, 55], [230, 55], [275, 65], [300, 55], [320, 70],
  [315, 100], [305, 130], [325, 165], [345, 195], [355, 230], [360, 260], [350, 290],
  [330, 305], [305, 295], [285, 315], [255, 340], [220, 355], [180, 358], [140, 350],
  [105, 330], [80, 300], [68, 265], [62, 230], [60, 195], [68, 155], [78, 120], [88, 100],
];

interface FigurePos {
  x: number;
  y: number;
  size: number; // 0.7..1.3 scale
  tier: 0 | 1 | 2; // depth tier (color)
  clusterKey?: string; // which location cluster this figure belongs to
}

// Generate stable figure positions inside the silhouette.
// count = number of figures to place (capped by totalApproved and MAX_FIGURES).
function generateFigurePositions(count: number, clusters: HeroCluster[]): FigurePos[] {
  const MAX_FIGURES = 120; // cap for performance
  const actualCount = Math.min(MAX_FIGURES, Math.max(0, count));
  if (actualCount === 0) return [];

  // Assign each figure to a cluster proportionally (by count)
  const totalClusterCount = clusters.reduce((s, c) => s + c.count, 0) || 1;
  const assignments: (string | undefined)[] = [];
  if (clusters.length > 0) {
    for (const c of clusters) {
      const n = Math.round((c.count / totalClusterCount) * actualCount);
      for (let i = 0; i < n; i++) assignments.push(c.key);
    }
  }
  // Fill remainder (when no clusters or rounding shortfall)
  while (assignments.length < actualCount) assignments.push(undefined);
  // Truncate to exact count
  assignments.length = actualCount;

  const rng = mulberry32(42); // deterministic seed for stable positions
  const positions: FigurePos[] = [];
  const { minX, maxX, minY, maxY } = SILHOUETTE_BOUNDS;
  const spacing = 18;
  // Hex grid with jitter for organic feel
  let row = 0;
  let y = minY + 8;
  let assigned = 0;
  while (y < maxY && assigned < actualCount) {
    const xOff = row % 2 === 0 ? 0 : spacing / 2;
    let x = minX + 8 + xOff;
    while (x < maxX && assigned < actualCount) {
      const jx = x + (rng() - 0.5) * 4;
      const jy = y + (rng() - 0.5) * 4;
      if (pointInPolygon(jx, jy, SILHOUETTE_POLY)) {
        const sizeRoll = rng();
        const size = 0.75 + sizeRoll * 0.55; // 0.75..1.3
        const tier = (sizeRoll < 0.33 ? 0 : sizeRoll < 0.66 ? 1 : 2) as 0 | 1 | 2;
        positions.push({ x: jx, y: jy, size, tier, clusterKey: assignments[assigned] });
        assigned++;
      }
      x += spacing;
    }
    y += spacing * 0.866;
    row++;
  }
  return positions;
}

// ---------------------------------------------------------------------------
const FIGURE_COLORS = ["#B82E3C", "#E63946", "#FF4D5E"]; // depth tiers

interface Props {
  data: HeroAggregate | null;
  status: "loading" | "live" | "error" | "empty";
  delta: number;
}

export function BangladeshExperienceViz({ data, status, delta }: Props) {
  const { t, locale } = useLocale();
  const reducedMotion = usePrefersReducedMotion();

  // Determine figure count: 1 figure per approved report, capped at MAX_FIGURES.
  const totalApproved = data?.totalApproved ?? 0;
  const targetFigureCount = Math.min(120, totalApproved);

  // Generate positions (stable, seeded) — memoized on count
  const positions = React.useMemo(
    () => generateFigurePositions(targetFigureCount, data?.byLocation ?? []),
    [targetFigureCount, data?.byLocation]
  );

  // Track how many figures are currently "revealed" — animate up to target.
  const [revealed, setRevealed] = React.useState(0);
  const revealedRef = React.useRef(0);

  // Initial reveal animation: stagger figures in over ~2.5–4s
  React.useEffect(() => {
    if (reducedMotion) {
      setRevealed(positions.length);
      revealedRef.current = positions.length;
      return;
    }
    if (positions.length === 0) {
      setRevealed(0);
      return;
    }
    // Reveal all current positions if this is the first load (revealed was 0)
    const isFirstLoad = revealedRef.current === 0;
    if (isFirstLoad) {
      // Initial staggered reveal: total duration ~3s, evenly distributed
      const total = positions.length;
      const staggerMs = Math.max(20, Math.min(60, 3000 / total));
      let i = 0;
      const tick = () => {
        i++;
        revealedRef.current = i;
        setRevealed(i);
        if (i < total) {
          setTimeout(tick, staggerMs);
        }
      };
      tick();
    }
    // If positions grew (delta), the delta-animation effect handles new figures.
  }, [positions.length, reducedMotion]);

  // Delta animation: when delta > 0, animate the new figures in (~600–1200ms)
  React.useEffect(() => {
    if (delta <= 0 || positions.length === 0) return;
    if (reducedMotion) {
      setRevealed(positions.length);
      revealedRef.current = positions.length;
      return;
    }
    const startFrom = revealedRef.current;
    const target = positions.length;
    if (target <= startFrom) return;
    const newCount = target - startFrom;
    // Animate new figures over ~800ms total
    const staggerMs = Math.max(40, Math.min(120, 800 / newCount));
    let i = startFrom;
    const tick = () => {
      i++;
      revealedRef.current = i;
      setRevealed(i);
      if (i < target) {
        setTimeout(tick, staggerMs);
      }
    };
    tick();
  }, [delta, positions.length, reducedMotion]);

  // Cluster lookup for tooltips
  const clusterMap = React.useMemo(() => {
    const m = new Map<string, HeroCluster>();
    for (const c of data?.byLocation ?? []) m.set(c.key, c);
    return m;
  }, [data?.byLocation]);

  // Hover state for tooltip
  const [hoveredCluster, setHoveredCluster] = React.useState<string | null>(null);

  // ----- RENDER -----
  const figureCount = Math.min(revealed, positions.length);
  const visiblePositions = positions.slice(0, figureCount);

  // Status badge
  const badge =
    status === "live" ? { labelBn: "লাইভ তথ্য", labelEn: "LIVE DATA", color: "var(--state-success)", pulse: !reducedMotion }
    : status === "empty" ? { labelBn: "তথ্য জমা হচ্ছে", labelEn: "Gathering data", color: "var(--state-warning)", pulse: false }
    : status === "error" ? { labelBn: "তথ্য পাওয়া যাচ্ছে না", labelEn: "DATA UNAVAILABLE", color: "var(--state-danger)", pulse: false }
    : { labelBn: "লোড হচ্ছে", labelEn: "Loading", color: "var(--fg-muted)", pulse: false };

  // Counter text
  const countNum = locale === "bn" ? toBnDigits(totalApproved) : totalApproved.toLocaleString("en-US");
  const counterLineBn = totalApproved > 0
    ? `${countNum}টি অনুমোদিত অভিজ্ঞতা থেকে তৈরি হচ্ছে বাংলাদেশের চিত্র`
    : "প্রথম অভিজ্ঞতাগুলো জমা হচ্ছে...";
  const counterLineEn = totalApproved > 0
    ? `Bangladesh, built from ${countNum} approved experiences`
    : "First experiences are coming in...";

  return (
    <div className="relative h-full w-full">
      {/* Status badge */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border-2 border-[#FFFBF0]/30 bg-[#0A0A0A]/40 px-2.5 py-1">
        <span
          className={`h-1.5 w-1.5 rounded-full ${badge.pulse ? "animate-pulse" : ""}`}
          style={{ background: badge.color, boxShadow: badge.pulse ? `0 0 6px ${badge.color}` : "none" }}
          aria-hidden="true"
        />
        <span className="font-body-bn text-[10px] font-bold uppercase tracking-wider text-[#FFFBF0]">
          {locale === "bn" ? badge.labelBn : badge.labelEn}
        </span>
      </div>

      {/* SVG visualization */}
      <svg
        viewBox="0 0 400 420"
        className="h-auto w-full"
        role="img"
        aria-label={
          status === "live"
            ? (locale === "bn"
              ? `${countNum}টি অনুমোদিত অভিজ্ঞতা থেকে তৈরি বাংলাদেশের ক্রাউড ভিজ্যুয়ালাইজেশন`
              : `Bangladesh crowd visualization built from ${countNum} approved experiences`)
            : (locale === "bn" ? "বাংলাদেশের সিল্যুয়েট — তথ্য জমা হচ্ছে" : "Bangladesh silhouette — gathering data")
        }
      >
        {/* Faint outline (always present, becomes the "waiting" state when no figures) */}
        <path
          d={BANGLADESH_PATH}
          fill="none"
          stroke="#FFFBF0"
          strokeWidth="2"
          strokeDasharray="6 4"
          opacity={status === "live" && figureCount > 0 ? 0.15 : 0.35}
          strokeLinejoin="round"
        />

        {/* Bangladesh backdrop fill (subtle, only when figures exist) */}
        {figureCount > 0 && (
          <path
            d={BANGLADESH_PATH}
            fill="#0A2A20"
            stroke="#0A0A0A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}

        {/* Crowd figures */}
        {visiblePositions.map((p, i) => {
          const isHovered = p.clusterKey && hoveredCluster === p.clusterKey;
          const opacity = reducedMotion ? 1 : Math.min(1, 0.6 + 0.4);
          const color = FIGURE_COLORS[p.tier];
          const s = 3.5 * p.size;
          // Idle breathing drift (only when not reduced-motion)
          const drift = reducedMotion ? 0 : Math.sin(i * 1.3) * 0.6;
          return (
            <g
              key={i}
              transform={`translate(${p.x}, ${p.y + drift}) scale(${p.size})`}
              opacity={opacity}
              style={{
                transformBox: "fill-box",
                transformOrigin: "center",
                animation: reducedMotion ? "none" : `jh-breathe ${4 + (i % 3)}s ease-in-out ${i * 0.04}s infinite alternate`,
                cursor: p.clusterKey ? "pointer" : "default",
              }}
              onMouseEnter={() => p.clusterKey && setHoveredCluster(p.clusterKey)}
              onMouseLeave={() => setHoveredCluster(null)}
              onFocus={() => p.clusterKey && setHoveredCluster(p.clusterKey)}
              onBlur={() => setHoveredCluster(null)}
              tabIndex={p.clusterKey ? 0 : -1}
            >
              {/* head */}
              <circle cx="0" cy="-2.2" r={s * 0.6} fill={color} />
              {/* body */}
              <rect
                x={-s * 0.5}
                y={0}
                width={s}
                height={s * 1.3}
                rx={s * 0.4}
                fill={color}
                opacity={isHovered ? 1 : 0.92}
              />
              {/* hover ring */}
              {isHovered && (
                <circle cx="0" cy="-1" r={s * 1.8} fill="none" stroke="#FFFBF0" strokeWidth="1" strokeDasharray="2 2" />
              )}
            </g>
          );
        })}

        {/* Empty/error state overlay text inside SVG (accessible) */}
        {figureCount === 0 && status !== "loading" && (
          <text
            x="200"
            y="210"
            textAnchor="middle"
            fill="#FFFBF0"
            opacity="0.6"
            fontSize="13"
            fontFamily="Hind Siliguri, sans-serif"
          >
            {status === "error"
              ? (locale === "bn" ? "তথ্য এখন পাওয়া যাচ্ছে না।" : "Data unavailable right now.")
              : (locale === "bn" ? "তথ্য জমা হচ্ছে..." : "Gathering data...")}
          </text>
        )}
      </svg>

      {/* Tooltip (hover) */}
      {hoveredCluster && clusterMap.has(hoveredCluster) && (() => {
        const c = clusterMap.get(hoveredCluster)!;
        const n = locale === "bn" ? toBnDigits(c.count) : c.count.toLocaleString("en-US");
        return (
          <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 border-2 border-[#0A0A0A] bg-[#FFFBF0] px-3 py-1.5 shadow-hard">
            <div className="font-body-bn text-xs font-bold text-[#0A0A0A]">
              {locale === "bn" ? c.labelBn : c.labelEn}
            </div>
            <div className="font-latin text-[10px] text-[#5C5346]">
              {n} {locale === "bn" ? "টি রিপোর্ট" : "reports"}
            </div>
          </div>
        );
      })()}

      {/* Live counter at bottom */}
      <div className="mt-2 text-center">
        <p className="font-body-bn text-xs leading-snug text-[#FFFBF0]/85 sm:text-sm">
          {locale === "bn" ? counterLineBn : counterLineEn}
        </p>
        {data?.intermediaryRate != null && totalApproved >= 3 && (
          <p className="font-body-bn mt-0.5 text-[10px] text-[#FFFBF0]/55">
            {locale === "bn"
              ? `${toBnDigits(Math.round(data.intermediaryRate * 100))}% অভিজ্ঞতায় মধ্যস্থতাকারী উল্লেখ`
              : `${Math.round(data.intermediaryRate * 100)}% mentioned an intermediary`}
          </p>
        )}
      </div>

      {/* Keyframe animation for breathing (defined once via style tag) */}
      <style>{`
        @keyframes jh-breathe {
          0% { transform: translateY(0) scale(1); }
          100% { transform: translateY(-1px) scale(1.04); }
        }
      `}</style>
    </div>
  );
}
