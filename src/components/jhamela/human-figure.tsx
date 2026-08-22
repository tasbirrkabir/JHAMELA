"use client";

// JHAMELA — HumanFigure
// A reusable, recognizable vector human figure (head + torso + arms + legs).
// Used to populate the Bangladesh crowd visualization.
//
// Variants are DETERMINISTIC (seeded by index) so the crowd looks organic but stable.
// Figures are designed to read clearly as PEOPLE even at small sizes:
//   - round head
//   - trapezoidal torso (shoulders wider than waist)
//   - two arms along the body
//   - two legs
//
// Rendered as a single <path> + <circle> for performance (not many sub-elements).
// Color: red (#E63946) for the crowd, with tiered opacity for depth.

import * as React from "react";

export interface FigureVariant {
  size: number;       // 0.6..1.3 scale
  rotation: number;   // -6..6 degrees
  opacity: number;    // 0.7..1.0
  tier: 0 | 1 | 2;    // depth tier (affects color shade)
}

// Seeded PRNG (mulberry32) for deterministic variants
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate a deterministic variant for figure at index i
export function figureVariant(i: number): FigureVariant {
  const rng = mulberry32(1000 + i * 7);
  const sizeRoll = rng();
  const size = 0.65 + sizeRoll * 0.65; // 0.65..1.3
  const rotation = (rng() - 0.5) * 8; // -4..4 deg
  const opacity = 0.7 + rng() * 0.3; // 0.7..1.0
  const tier = (sizeRoll < 0.33 ? 0 : sizeRoll < 0.66 ? 1 : 2) as 0 | 1 | 2;
  return { size, rotation, opacity, tier };
}

const TIER_COLORS = ["#B82E3C", "#E63946", "#FF4D5E"];

interface HumanFigureProps {
  x: number;
  y: number;
  variant: FigureVariant;
  /** unique id suffix for gradient/clip uniqueness if needed */
  idSuffix?: string;
  className?: string;
  style?: React.CSSProperties;
}

// The figure is drawn in a local 0..10 x 0..14 coordinate space, centered at (5, 7).
// It is then translated to (x, y) and scaled/rotated.
// viewBox-equivalent local geometry:
//   head: circle at (5, 2.5) r=2
//   torso: trapezoid shoulders(2,5)->(8,5)->(7,11)->(3,11)
//   arms: two thin rects along sides
//   legs: two rects from waist down
const FIGURE_PATH = [
  // torso (trapezoid: wide shoulders, narrower waist)
  "M 2.2 5 L 7.8 5 L 7.2 11 L 2.8 11 Z",
  // left arm
  "M 1.8 5.2 L 2.3 10.5 L 1.3 10.7 L 0.9 5.4 Z",
  // right arm
  "M 8.2 5.2 L 7.7 10.5 L 8.7 10.7 L 9.1 5.4 Z",
  // left leg
  "M 3.2 11 L 3.4 14 L 4.4 14 L 4.3 11 Z",
  // right leg
  "M 5.7 11 L 5.6 14 L 6.6 14 L 6.8 11 Z",
].join(" ");

export const HumanFigure = React.memo(function HumanFigure({
  x,
  y,
  variant,
  idSuffix = "",
  className,
  style,
}: HumanFigureProps) {
  const color = TIER_COLORS[variant.tier];
  // The figure local space is 10x14; we translate so the center (5,7) lands at (x,y)
  const tx = x - 5 * variant.size;
  const ty = y - 7 * variant.size;
  return (
    <g
      transform={`translate(${tx} ${ty}) scale(${variant.size}) rotate(${variant.rotation} 5 7)`}
      opacity={variant.opacity}
      className={className}
      style={style}
    >
      {/* head */}
      <circle cx="5" cy="2.5" r="2" fill={color} />
      {/* torso + arms + legs as one path */}
      <path d={FIGURE_PATH} fill={color} />
    </g>
  );
});
