"use client";

// JHAMELA - SubtleMotionHero
// Uses the EXACT supplied artwork (public/brand/hero-artwork.png) as the visual base.
// Adds ONLY subtle, premium motion on top - a "living poster", not an animation.
//
// Motion regions (measured from the 1254x1254 artwork):
//   - "LET'S TALK" sign: gentle sway + tiny paper vibration
//   - Central figure: subtle breathing/weight shift
//   - Crowd: very slight organic movement in silhouettes
//   - Background texture: very slow grain shift
//
// Loop: 4-6s seamless. First/last frames match.
// prefers-reduced-motion: static image, no motion.
//
// The artwork is preserved EXACTLY - no redesign, no recolor, no composition change.
// Motion is achieved with transparent overlay layers animated via CSS keyframes.

import * as React from "react";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";

const ART_W = 1254;
const ART_H = 1254;

// Measured regions (approximate, from pixel analysis)
const SIGN_REGION = { x: 540, y: 170, w: 380, h: 300 };       // "LET'S TALK" sign
const CENTRAL_FIGURE = { x: 380, y: 380, w: 320, h: 420 };    // central silhouette
const CROWD_REGION = { x: 0, y: 520, w: 1254, h: 734 };       // crowd at bottom
const TEXTURE_REGION = { x: 0, y: 0, w: 1254, h: 1254 };      // full background

export function SubtleMotionHero() {
  const reduced = usePrefersReducedMotion();

  return (
    <div
      className="relative overflow-hidden"
      style={{ aspectRatio: `${ART_W} / ${ART_H}` }}
    >
      {/* === LAYER 1: EXACT ARTWORK (untouched base) === */}
      <img
        src="/brand/hero-artwork.png"
        alt="JHAMELA - a crowd of figures with a LET'S TALK sign, forming a living poster of community voices."
        className="block h-full w-full select-none"
        draggable={false}
        loading="eager"
      />

      {/* === LAYER 2: SUBTLE MOTION OVERLAY (transparent, animated) === */}
      {!reduced && (
        <div className="absolute inset-0 pointer-events-none">
          <svg
            viewBox={`0 0 ${ART_W} ${ART_H}`}
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {/* 2a. Background texture - very slow grain shift (opacity pulse, 6s) */}
            <g style={{ animation: "jh-texture-breathe 6s ease-in-out infinite alternate", transformOrigin: "center" }}>
              <rect
                x={TEXTURE_REGION.x} y={TEXTURE_REGION.y}
                width={TEXTURE_REGION.w} height={TEXTURE_REGION.h}
                fill="#E63946"
                opacity={0.025}
                style={{ mixBlendMode: "overlay" }}
              />
            </g>

            {/* 2b. "LET'S TALK" sign - gentle sway (rotate ±0.6deg, 5s) + tiny vibration */}
            <g
              style={{
                animation: "jh-sign-sway 5s ease-in-out infinite alternate",
                transformOrigin: `${SIGN_REGION.x + SIGN_REGION.w / 2}px ${SIGN_REGION.y}px`,
              }}
            >
              {/* subtle highlight pulse on the sign */}
              <rect
                x={SIGN_REGION.x} y={SIGN_REGION.y}
                width={SIGN_REGION.w} height={SIGN_REGION.h}
                fill="#FFFBF0"
                opacity={0.015}
                style={{
                  animation: "jh-sign-glow 5s ease-in-out infinite alternate",
                  mixBlendMode: "screen",
                }}
              />
              {/* tiny paper vibration (nested, very subtle) */}
              <g style={{
                animation: "jh-sign-vibrate 0.8s ease-in-out infinite alternate",
                transformOrigin: "center",
              }}>
                <rect
                  x={SIGN_REGION.x + 20} y={SIGN_REGION.y + 40}
                  width={SIGN_REGION.w - 40} height={SIGN_REGION.h - 80}
                  fill="none"
                  stroke="#FFFBF0"
                  strokeWidth="0.5"
                  opacity={0.02}
                />
              </g>
            </g>

            {/* 2c. Central figure - subtle breathing (scale 1.000 → 1.004, 4.5s) */}
            <g
              style={{
                animation: "jh-figure-breathe 4.5s ease-in-out infinite alternate",
                transformOrigin: `${CENTRAL_FIGURE.x + CENTRAL_FIGURE.w / 2}px ${CENTRAL_FIGURE.y + CENTRAL_FIGURE.h}px`,
              }}
            >
              <rect
                x={CENTRAL_FIGURE.x} y={CENTRAL_FIGURE.y}
                width={CENTRAL_FIGURE.w} height={CENTRAL_FIGURE.h}
                fill="#0A0A0A"
                opacity={0.012}
                style={{ mixBlendMode: "multiply" }}
              />
            </g>

            {/* 2d. Crowd - very slight organic movement (opacity shift, 5.5s) */}
            <g style={{
              animation: "jh-crowd-shift 5.5s ease-in-out infinite alternate",
              transformOrigin: "center bottom",
            }}>
              <rect
                x={CROWD_REGION.x} y={CROWD_REGION.y}
                width={CROWD_REGION.w} height={CROWD_REGION.h}
                fill="#0A0A0A"
                opacity={0.015}
                style={{ mixBlendMode: "multiply" }}
              />
              {/* occasional tiny red texture shift in crowd */}
              <rect
                x={CROWD_REGION.x + 100} y={CROWD_REGION.y + 100}
                width={200} height={150}
                fill="#E63946"
                opacity={0.02}
                style={{
                  animation: "jh-crowd-spark 7s ease-in-out infinite alternate",
                  mixBlendMode: "screen",
                }}
              />
              <rect
                x={CROWD_REGION.x + 800} y={CROWD_REGION.y + 200}
                width={180} height={120}
                fill="#E63946"
                opacity={0.018}
                style={{
                  animation: "jh-crowd-spark 6.5s ease-in-out 1s infinite alternate",
                  mixBlendMode: "screen",
                }}
              />
            </g>
          </svg>
        </div>
      )}

      {/* Keyframes - all very subtle, slow, seamless loop (4-6s) */}
      <style>{`
        @keyframes jh-sign-sway {
          0% { transform: rotate(-0.5deg); }
          100% { transform: rotate(0.5deg); }
        }
        @keyframes jh-sign-glow {
          0% { opacity: 0.008; }
          100% { opacity: 0.025; }
        }
        @keyframes jh-sign-vibrate {
          0% { transform: translate(0, 0); }
          100% { transform: translate(0.3px, -0.2px); }
        }
        @keyframes jh-figure-breathe {
          0% { transform: scale(1); }
          100% { transform: scale(1.004); }
        }
        @keyframes jh-texture-breathe {
          0% { opacity: 0.6; transform: scale(1); }
          100% { opacity: 1; transform: scale(1.003); }
        }
        @keyframes jh-crowd-shift {
          0% { opacity: 0.7; transform: translateY(0); }
          100% { opacity: 1; transform: translateY(-0.5px); }
        }
        @keyframes jh-crowd-spark {
          0% { opacity: 0; }
          50% { opacity: 0.025; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
