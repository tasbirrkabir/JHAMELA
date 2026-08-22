"use client";

// JHAMELA — ParallaxHero
// Uses GSAP ScrollTrigger to drive a subtle parallax on the hero artwork layers.
// Layers move at different yPercent rates on scroll, creating depth.
// Respects prefers-reduced-motion (no parallax).

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";
import { SubtleMotionHero } from "@/components/jhamela/subtle-motion-hero";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ParallaxHero() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const layersRef = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  React.useEffect(() => {
    if (reduced) return; // no parallax for reduced motion
    if (!layersRef.current) return;

    const layers = layersRef.current;
    const ctx = gsap.context(() => {
      // Subtle parallax: artwork layer moves up slower than scroll, creating depth
      // Layer 1 (artwork): yPercent 12 (slowest)
      // Layer 2 (motion overlay): yPercent 6 (slightly faster, parallax separation)
      gsap.to('[data-parallax-layer="artwork"]', {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
      gsap.to('[data-parallax-layer="overlay"]', {
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
    }, layers);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden">
      <div ref={layersRef} className="relative">
        {/* Artwork base layer (parallax layer 1) */}
        <div data-parallax-layer="artwork" className="relative will-change-transform">
          <SubtleMotionHero />
        </div>
      </div>
    </div>
  );
}
