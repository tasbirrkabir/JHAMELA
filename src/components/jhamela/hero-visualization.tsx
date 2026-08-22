"use client";

// JHAMELA — HeroVisualization
// Uses the supplied approved hero panel image (public/brand/hero-panel-base.png) as the
// EXACT STATIC BASE. Does NOT redesign, redraw, or replace the image.
//
// On top of the static image, a transparent animation + data overlay adds:
//   1. Dynamic live count (real approved report count from /api/hero/aggregate)
//      — covers the baked-in placeholder number with a card-green patch, renders the real count
//   2. Dynamic live/ unavailable status badge
//   3. Animated red figures entering from the left along the existing dotted paths
//      toward the Bangladesh crowd (formation ~3s, delta on new reports ~700–1200ms)
//   4. Subtle crowd breathing overlay (very subtle, GPU-friendly)
//
// prefers-reduced-motion: static image + dynamic text only (no movement).
//
// CRITICAL ACCEPTANCE TEST: at rest (no motion), the hero looks IDENTICAL to the supplied image.
// Only MOTION and REAL-TIME DATA BEHAVIOR are added.

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useHeroData, usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";
import { toBnDigits } from "@/components/jhamela/ui-primitives";

// Image native dimensions — overlay coordinates are in this viewBox space
const IMG_W = 500;
const IMG_H = 469;

// Pixel-precise regions (measured from the supplied image):
const COUNT_BBOX = { x: 55, y: 386, w: 95, h: 24 };   // baked-in "2,803+" number area
const STATUS_BBOX = { x: 18, y: 12, w: 200, h: 22 };   // top-left status label area
const LEFT_FIGURES_REGION = { xMin: 37, xMax: 179, yMin: 100, yMax: 349 }; // scattered figures on left
const CROWD_CENTER = { x: 281, y: 225 };               // Bangladesh crowd center

// Card background color (sampled from image) — used for the cover patch
const CARD_BG = "#0B3F32";

export function HeroVisualization() {
  const { locale } = useLocale();
  const { data, status, delta } = useHeroData();
  const reduced = usePrefersReducedMotion();

  const totalApproved = data?.totalApproved ?? 0;

  // Format the live count
  const countStr = locale === "bn"
    ? `${toBnDigits(totalApproved)}টি`
    : `${totalApproved.toLocaleString("en-US")}`;
  const countSuffix = locale === "bn" ? "অনুমোদিত অভিজ্ঞতা" : "approved";

  // Status badge text
  const statusInfo =
    status === "live" ? { bn: "লাইভ তথ্য", en: "LIVE DATA", color: "#4ADE80", pulse: !reduced }
    : status === "empty" ? { bn: "তথ্য জমা হচ্ছে", en: "GATHERING", color: "#FBBF24", pulse: false }
    : status === "error" ? { bn: "তথ্য পাওয়া যাচ্ছে না", en: "UNAVAILABLE", color: "#F87171", pulse: false }
    : { bn: "লোড হচ্ছে", en: "LOADING", color: "#9CA3AF", pulse: false };

  return (
    <div
      className="relative overflow-hidden"
      style={{ aspectRatio: `${IMG_W} / ${IMG_H}` }}
    >
      {/* ===== LAYER 1: EXACT STATIC BASE IMAGE (untouched) ===== */}
      <img
        src="/brand/hero-panel-base.png"
        alt="ঝামেলা — অসংখ্য অভিজ্ঞতা থেকে তৈরি বাংলাদেশের চিত্র। প্রতিটি লাল আকৃতি একটি বেনামি অভিজ্ঞতা।"
        className="block h-full w-full select-none"
        draggable={false}
      />

      {/* ===== LAYER 2: TRANSPARENT ANIMATION + DATA OVERLAY ===== */}
      <div className="absolute inset-0">
        <svg
          viewBox={`0 0 ${IMG_W} ${IMG_H}`}
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          {/* --- 2a. Cover the baked-in count number with card-green patch, render real count --- */}
          <rect
            x={COUNT_BBOX.x}
            y={COUNT_BBOX.y}
            width={COUNT_BBOX.w + 40}
            height={COUNT_BBOX.h + 4}
            fill={CARD_BG}
            rx={2}
          />
          <text
            x={COUNT_BBOX.x + 2}
            y={COUNT_BBOX.y + COUNT_BBOX.h - 6}
            fill="#E63946"
            fontFamily="Bricolage Grotesque, Inter, sans-serif"
            fontWeight="800"
            fontSize="20"
          >
            {countStr}
          </text>
          <text
            x={COUNT_BBOX.x + 2}
            y={COUNT_BBOX.y + COUNT_BBOX.h + 14}
            fill="#FFFBF0"
            opacity="0.75"
            fontFamily="Hind Siliguri, sans-serif"
            fontWeight="500"
            fontSize="10"
          >
            {countSuffix}
          </text>

          {/* --- 2b. Cover the baked-in top status, render dynamic live status --- */}
          <rect
            x={STATUS_BBOX.x}
            y={STATUS_BBOX.y}
            width={STATUS_BBOX.w}
            height={STATUS_BBOX.h}
            fill={CARD_BG}
            rx={2}
          />
          <circle
            cx={STATUS_BBOX.x + 8}
            cy={STATUS_BBOX.y + STATUS_BBOX.h / 2}
            r="4"
            fill={statusInfo.color}
          >
            {statusInfo.pulse && (
              <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
            )}
          </circle>
          <text
            x={STATUS_BBOX.x + 18}
            y={STATUS_BBOX.y + STATUS_BBOX.h / 2 + 4}
            fill="#FFFBF0"
            fontFamily="Hind Siliguri, sans-serif"
            fontWeight="700"
            fontSize="12"
          >
            {locale === "bn" ? statusInfo.bn : statusInfo.en}
          </text>

          {/* --- 2c. Animated entering figures (left → crowd) --- */}
          {!reduced && (
            <EnteringFigures delta={delta} totalApproved={totalApproved} />
          )}

          {/* --- 2d. Subtle crowd breathing overlay --- */}
          {!reduced && <CrowdBreathing />}
        </svg>
      </div>

      {/* Accessible live region for screen readers (the count is also visible visually) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {locale === "bn"
          ? `${toBnDigits(totalApproved)}টি অনুমোদিত অভিজ্ঞতা`
          : `${totalApproved} approved experiences`}
      </div>

      {/* Keyframes for the overlay animation (CSS, GPU-friendly) */}
      <style>{`
        @keyframes jh-enter-figure {
          0% { opacity: 0; transform: translate(0, 0) scale(0.5); }
          30% { opacity: 0.9; transform: translate(0, 0) scale(1); }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.8); }
        }
        @keyframes jh-breathe-overlay {
          0%, 100% { opacity: 0.04; }
          50% { opacity: 0.09; }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// EnteringFigures — small red figures that animate from the left region toward
// the crowd center along the existing dotted paths.
// On first mount: ~3s staggered formation.
// On delta (new approved reports): a few new figures enter (~700–1200ms).
// ---------------------------------------------------------------------------
function EnteringFigures({ delta }: { delta: number; totalApproved: number }) {
  // Generate stable entry points in the left scattered-figures region
  const entryPoints = React.useMemo(() => {
    const pts: { startX: number; startY: number; endX: number; endY: number; delay: number }[] = [];
    const { xMin, xMax, yMin, yMax } = LEFT_FIGURES_REGION;
    const count = 6; // figures that animate in
    for (let i = 0; i < count; i++) {
      const startX = xMin + 10 + ((i * 23) % (xMax - xMin - 20));
      const startY = yMin + 20 + ((i * 37) % (yMax - yMin - 40));
      // End point: crowd center with slight spread
      const endX = CROWD_CENTER.x - 30 + (i % 3) * 25;
      const endY = CROWD_CENTER.y - 40 + (i % 4) * 25;
      const delay = i * 0.4; // staggered over ~2.4s
      pts.push({ startX, startY, endX, endY, delay });
    }
    return pts;
  }, []);

  // Track whether initial formation has played
  const [formed, setFormed] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setFormed(true), 3500);
    return () => clearTimeout(t);
  }, []);

  // Delta figures: when delta > 0, spawn a few extra entering figures
  const [deltaKey, setDeltaKey] = React.useState(0);
  React.useEffect(() => {
    if (delta > 0) setDeltaKey((k) => k + 1);
  }, [delta]);

  return (
    <g>
      {/* Initial formation figures */}
      {!formed && entryPoints.map((p, i) => (
        <g key={`init-${i}`}>
          {/* small red figure: head + body */}
          <g
            style={{
              animation: `jh-enter-figure 2.8s ease-out ${p.delay}s forwards`,
              // @ts-expect-error CSS custom properties
              "--dx": `${p.endX - p.startX}px`,
              "--dy": `${p.endY - p.startY}px`,
              transformOrigin: `${p.startX}px ${p.startY}px`,
            } as React.CSSProperties}
          >
            <circle cx={p.startX} cy={p.startY} r="3" fill="#E63946" />
            <rect x={p.startX - 2} y={p.startY + 2} width="4" height="5" rx="1.5" fill="#E63946" />
          </g>
        </g>
      ))}

      {/* Delta figures (new approved reports) */}
      {delta > 0 && entryPoints.slice(0, Math.min(delta, 4)).map((p, i) => (
        <g key={`delta-${deltaKey}-${i}`}>
          <g
            style={{
              animation: `jh-enter-figure 1s ease-out ${i * 0.15}s forwards`,
              // @ts-expect-error CSS custom properties
              "--dx": `${CROWD_CENTER.x - p.endX}px`,
              "--dy": `${CROWD_CENTER.y - p.endY}px`,
              transformOrigin: `${p.endX}px ${p.endY}px`,
            } as React.CSSProperties}
          >
            <circle cx={p.endX} cy={p.endY} r="2.5" fill="#FF4D5E" />
            <rect x={p.endX - 1.5} y={p.endY + 1.5} width="3" height="4" rx="1" fill="#FF4D5E" />
          </g>
        </g>
      ))}
    </g>
  );
}

// ---------------------------------------------------------------------------
// CrowdBreathing — a very subtle pulsing overlay on the crowd region.
// Does NOT move or change individual figures — just a faint opacity pulse
// over the crowd area to make it feel "alive" without distraction.
// ---------------------------------------------------------------------------
function CrowdBreathing() {
  return (
    <g>
      <rect
        x={150}
        y={95}
        width={260}
        height={265}
        fill="#FF4D5E"
        rx={4}
        style={{
          animation: "jh-breathe-overlay 5s ease-in-out infinite",
          mixBlendMode: "screen",
        }}
      />
    </g>
  );
}
