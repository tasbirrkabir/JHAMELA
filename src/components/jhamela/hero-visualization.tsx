"use client";

// JHAMELA — HeroVisualization (NATIVE, no raster)
// A premium, editorial, neo-brutalist data visualization built entirely from
// DOM + SVG elements. No <img>, no CSS background, no screenshot.
//
// Structure:
//   HeroPanel (div, neo-brutalist card)
//   ├── Live status badge (HTML text, pulsing dot)
//   ├── SVG visualization
//   │   ├── subtle Bangladesh outline (positioning guide, faint)
//   │   ├── curved dotted motion paths
//   │   ├── human figures (native <g> vectors, animated along paths)
//   │   └── Bangladesh crowd (figures positioned inside the silhouette)
//   └── Live aggregate label (HTML text, real approved count)
//
// Data: real approved report count from /api/hero/aggregate.
// visualDensity is derived from real count (NOT displayed as data).
//
// Animation:
//   0.0s   — figures scattered at entry points (off-screen left)
//   0.4-2.8s — figures travel along curved dotted paths to settle
//   2.8-3.5s — Bangladesh crowd complete
//   3.5s+  — subtle organic idle motion
//   delta  — new figures enter when approved count increases
//
// prefers-reduced-motion: static final crowd, no movement, real count still shown.

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useHeroData, usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";
import { HumanFigure, figureVariant } from "@/components/jhamela/human-figure";
import {
  BANGLADESH_PATH,
  SILHOUETTE_VIEWBOX,
  generateCrowdPositions,
  motionPath,
  computeVisualDensity,
} from "@/components/jhamela/bangladesh-crowd";
import { toBnDigits } from "@/components/jhamela/ui-primitives";

export function HeroVisualization() {
  const { locale } = useLocale();
  const { data, status, delta } = useHeroData();
  const reduced = usePrefersReducedMotion();

  const totalApproved = data?.totalApproved ?? 0;
  const visualDensity = computeVisualDensity(totalApproved);

  // Generate stable crowd positions (memoized on density)
  const positions = React.useMemo(
    () => generateCrowdPositions(visualDensity),
    [visualDensity]
  );

  // Animation phase: 0 = forming, 1 = formed (settled)
  const [formed, setFormed] = React.useState(false);
  React.useEffect(() => {
    if (reduced) {
      setFormed(true);
      return;
    }
    const t = setTimeout(() => setFormed(true), 3500);
    return () => clearTimeout(t);
  }, [reduced]);

  // Live status info
  const statusInfo =
    status === "live" ? { bn: "লাইভ তথ্য", en: "LIVE DATA", color: "var(--state-success)", pulse: !reduced && status === "live" }
    : status === "empty" ? { bn: "তথ্য জমা হচ্ছে", en: "GATHERING", color: "var(--state-warning)", pulse: false }
    : status === "error" ? { bn: "তথ্য পাওয়া যাচ্ছে না", en: "UNAVAILABLE", color: "var(--state-danger)", pulse: false }
    : { bn: "লোড হচ্ছে", en: "LOADING", color: "var(--fg-muted)", pulse: false };

  // Count text (bilingual)
  const countNum = locale === "bn" ? toBnDigits(totalApproved) : totalApproved.toLocaleString("en-US");

  return (
    <div className="brutal-card relative overflow-hidden bg-[var(--brand-primary)]">
      {/* Diagonal stripe accent top */}
      <div className="brutal-stripes absolute left-0 right-0 top-0 h-1.5 z-10" aria-hidden="true" />

      {/* === Top status badge (native HTML text) === */}
      <div className="absolute left-3 top-4 z-20 flex items-center gap-1.5">
        <span
          className={`inline-block h-2 w-2 rounded-full ${statusInfo.pulse ? "animate-pulse" : ""}`}
          style={{ background: statusInfo.color, boxShadow: statusInfo.pulse ? `0 0 6px ${statusInfo.color}` : "none" }}
          aria-hidden="true"
        />
        <span className="font-body-bn text-[11px] font-bold uppercase tracking-wider text-[var(--brand-primary-foreground)]">
          {locale === "bn" ? statusInfo.bn : statusInfo.en}
        </span>
      </div>

      {/* === SVG visualization (native vector) === */}
      <div className="relative w-full" style={{ aspectRatio: `${SILHOUETTE_VIEWBOX.w} / ${SILHOUETTE_VIEWBOX.h}` }}>
        <svg
          viewBox={`0 0 ${SILHOUETTE_VIEWBOX.w} ${SILHOUETTE_VIEWBOX.h}`}
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={
            status === "live"
              ? (locale === "bn"
                ? `${countNum}টি অনুমোদিত অভিজ্ঞতা থেকে তৈরি বাংলাদেশের ক্রাউড ভিজ্যুয়ালাইজেশন`
                : `Bangladesh crowd visualization built from ${countNum} approved experiences`)
              : (locale === "bn" ? "বাংলাদেশের সিল্যুয়েট" : "Bangladesh silhouette")
          }
        >
          <defs>
            {/* Reusable figure symbol for the crowd (static, no animation) */}
            <symbol id="jh-fig" viewBox="0 0 10 14" overflow="visible">
              <circle cx="5" cy="2.5" r="2" />
              <path d="M 2.2 5 L 7.8 5 L 7.2 11 L 2.8 11 Z M 1.8 5.2 L 2.3 10.5 L 1.3 10.7 L 0.9 5.4 Z M 8.2 5.2 L 7.7 10.5 L 8.7 10.7 L 9.1 5.4 Z M 3.2 11 L 3.4 14 L 4.4 14 L 4.3 11 Z M 5.7 11 L 5.6 14 L 6.6 14 L 6.8 11 Z" />
            </symbol>
          </defs>

          {/* Subtle hidden positioning guide: faint Bangladesh outline (only visible when few/no figures) */}
          <path
            d={BANGLADESH_PATH}
            fill="none"
            stroke="#FFFBF0"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity={visualDensity === 0 ? 0.4 : 0.1}
            strokeLinejoin="round"
          />

          {/* Curved dotted motion paths (visible during formation, fade after) */}
          {!reduced && !formed && positions.slice(0, 8).map((fig, i) => (
            <path
              key={`path-${i}`}
              d={motionPath(fig)}
              fill="none"
              stroke="#FFFBF0"
              strokeWidth="0.8"
              strokeDasharray="2 3"
              opacity={0.35}
            />
          ))}

          {/* === Human figures === */}
          {reduced ? (
            // Reduced motion: render all figures at final positions, no animation
            positions.map((fig, i) => (
              <HumanFigure
                key={i}
                x={fig.x}
                y={fig.y}
                variant={figureVariant(fig.variantIndex)}
              />
            ))
          ) : (
            // Animated: figures travel along paths to settle
            positions.map((fig, i) => (
              <AnimatedFigure
                key={i}
                fig={fig}
                index={i}
                formed={formed}
              />
            ))
          )}

          {/* Delta figures: new figures entering when approved count increases */}
          {!reduced && delta > 0 && (
            <DeltaFigures delta={delta} existingCount={positions.length} />
          )}

          {/* Empty state text (inside SVG, accessible) */}
          {visualDensity === 0 && (
            <text
              x={SILHOUETTE_VIEWBOX.w / 2}
              y={SILHOUETTE_VIEWBOX.h / 2}
              textAnchor="middle"
              fill="#FFFBF0"
              opacity="0.6"
              fontSize="13"
              fontFamily="Hind Siliguri, sans-serif"
            >
              {status === "error"
                ? (locale === "bn" ? "তথ্য এখন পাওয়া যাচ্ছে না।" : "Data unavailable.")
                : (locale === "bn" ? "তথ্য জমা হচ্ছে..." : "Gathering data...")}
            </text>
          )}
        </svg>
      </div>

      {/* === Bottom live aggregate label (native HTML text) === */}
      <div className="border-t-2 border-[var(--brand-primary-foreground)]/15 px-4 py-3">
        <div className="flex items-baseline gap-2">
          {/* people icon */}
          <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0 self-center" aria-hidden="true">
            <circle cx="5" cy="4" r="2" fill="#E63946" />
            <path d="M 2 12 Q 2 8 5 8 Q 8 8 8 12 Z" fill="#E63946" />
            <circle cx="10" cy="4.5" r="1.6" fill="#E63946" opacity="0.7" />
            <path d="M 8 12 Q 8 9 10 9 Q 12 9 12 12 Z" fill="#E63946" opacity="0.7" />
          </svg>
          <span className="font-latin text-2xl font-extrabold text-[var(--brand-accent)] leading-none">
            {countNum}
          </span>
          <span className="font-body-bn text-sm text-[var(--brand-primary-foreground)]/85">
            {locale === "bn" ? "টি অনুমোদিত অভিজ্ঞতা" : "approved experiences"}
          </span>
        </div>
        <p className="font-body-bn mt-1 text-xs text-[var(--brand-primary-foreground)]/60">
          {locale === "bn"
            ? "অসংখ্য অভিজ্ঞতা থেকে তৈরি বাংলাদেশের চিত্র"
            : "Bangladesh, formed from countless experiences"}
        </p>
        {data?.intermediaryRate != null && totalApproved >= 3 && (
          <p className="font-body-bn mt-0.5 text-[10px] text-[var(--brand-primary-foreground)]/45">
            {locale === "bn"
              ? `${toBnDigits(Math.round(data.intermediaryRate * 100))}% অভিজ্ঞতায় মধ্যস্থতাকারী উল্লেখ`
              : `${Math.round(data.intermediaryRate * 100)}% mentioned an intermediary`}
          </p>
        )}
      </div>

      {/* Accessible live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {locale === "bn"
          ? `${countNum}টি অনুমোদিত অভিজ্ঞতা`
          : `${countNum} approved experiences`}
      </div>

      {/* Keyframes (scoped, GPU-friendly) */}
      <style>{`
        @keyframes jh-fig-enter {
          0% { opacity: 0; offset-distance: 0%; }
          15% { opacity: 0.9; }
          100% { opacity: var(--fig-opacity, 1); offset-distance: 100%; }
        }
        @keyframes jh-fig-breathe {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-0.4px); }
        }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AnimatedFigure — travels along a curved motion path to its final position.
// Uses CSS offset-path for smooth GPU-accelerated motion.
// Falls back to opacity-only if offset-path is unsupported.
// ---------------------------------------------------------------------------
function AnimatedFigure({
  fig,
  index,
  formed,
}: {
  fig: { x: number; y: number; startX: number; startY: number; variantIndex: number };
  index: number;
  formed: boolean;
}) {
  const variant = figureVariant(fig.variantIndex);
  const path = motionPath(fig);
  // Stagger entry over ~2.4s
  const delay = (index % 30) * 0.06;

  // After formation, apply subtle breathing
  const breathDelay = (index % 7) * 0.4;

  return (
    <g
      style={{
        offsetPath: `path("${path}")`,
        offsetDistance: formed ? "100%" : "0%",
        animation: formed
          ? `jh-fig-breathe ${4 + (index % 3)}s ease-in-out ${breathDelay}s infinite alternate`
          : `jh-fig-enter 2.4s ease-out ${delay}s forwards`,
        opacity: formed ? variant.opacity : 0,
        // fallback position for browsers without offset-path support
        transform: formed ? `translate(${fig.x}px, ${fig.y}px)` : undefined,
      } as React.CSSProperties}
    >
      <g transform={`translate(${formed ? -5 : -5} ${formed ? -7 : -7}) scale(${variant.size}) rotate(${variant.rotation} 5 7)`} opacity={variant.opacity}>
        <circle cx="5" cy="2.5" r="2" fill={["#B82E3C", "#E63946", "#FF4D5E"][variant.tier]} />
        <path
          d="M 2.2 5 L 7.8 5 L 7.2 11 L 2.8 11 Z M 1.8 5.2 L 2.3 10.5 L 1.3 10.7 L 0.9 5.4 Z M 8.2 5.2 L 7.7 10.5 L 8.7 10.7 L 9.1 5.4 Z M 3.2 11 L 3.4 14 L 4.4 14 L 4.3 11 Z M 5.7 11 L 5.6 14 L 6.6 14 L 6.8 11 Z"
          fill={["#B82E3C", "#E63946", "#FF4D5E"][variant.tier]}
        />
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// DeltaFigures — new figures entering when approved count increases.
// Animates a small group entering along fresh paths.
// ---------------------------------------------------------------------------
function DeltaFigures({ delta, existingCount }: { delta: number; existingCount: number }) {
  // Generate a few new entry positions (reusing the crowd generator with a different seed)
  const newPositions = React.useMemo(
    () => generateCrowdPositions(Math.min(delta, 5), 999 + existingCount),
    [delta, existingCount]
  );

  return (
    <>
      {newPositions.map((fig, i) => (
        <g key={`delta-${existingCount}-${i}`}>
          {/* dotted entry path */}
          <path
            d={motionPath(fig)}
            fill="none"
            stroke="#FFFBF0"
            strokeWidth="0.8"
            strokeDasharray="2 3"
            opacity="0.35"
          />
          <g
            style={{
              offsetPath: `path("${motionPath(fig)}")`,
              offsetDistance: "0%",
              animation: `jh-fig-enter 1s ease-out ${i * 0.12}s forwards`,
              opacity: 0,
            } as React.CSSProperties}
          >
            <g transform="translate(-5 -7) scale(1) rotate(0)">
              <circle cx="5" cy="2.5" r="2" fill="#FF4D5E" />
              <path
                d="M 2.2 5 L 7.8 5 L 7.2 11 L 2.8 11 Z M 1.8 5.2 L 2.3 10.5 L 1.3 10.7 L 0.9 5.4 Z M 8.2 5.2 L 7.7 10.5 L 8.7 10.7 L 9.1 5.4 Z M 3.2 11 L 3.4 14 L 4.4 14 L 4.3 11 Z M 5.7 11 L 5.6 14 L 6.6 14 L 6.8 11 Z"
                fill="#FF4D5E"
              />
            </g>
          </g>
        </g>
      ))}
    </>
  );
}
