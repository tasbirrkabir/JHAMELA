"use client";

// JHAMELA - ViewTransition
// A reusable, editorial, neo-brutalist page/view transition wrapper.
// Built on framer-motion (already installed). No new libraries.
//
// BEHAVIOR:
//   EXIT:  current view moves slightly up + fades (120-160ms, ease-in)
//   ENTER: new view enters from slightly below + settles (180-240ms, ease-out)
//   ACCENT: a thin red horizontal bar briefly sweeps across the top of the content
//           area during the transition (~120ms) - editorial page marker, not a loader.
//
// STABILITY:
//   - mode="wait" → exit completes before enter (no double-render, no flash)
//   - header/footer are OUTSIDE this wrapper → persistent chrome, no jump
//   - transform/opacity only (GPU-friendly, no layout shift)
//   - scroll-to-top on view change (not on in-form step changes)
//
// REDUCED MOTION:
//   prefers-reduced-motion → near-instant opacity change (≤100ms), no movement, no accent bar.
//
// IN-FORM STEPS:
//   The report flow's internal step changes do NOT trigger this transition
//   (they're handled inside ReportView with a smaller motion).

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";

interface ViewTransitionProps {
  /** The current view key - when this changes, the transition runs. */
  viewKey: string;
  children: React.ReactNode;
}

export function ViewTransition({ viewKey, children }: ViewTransitionProps) {
  const reduced = usePrefersReducedMotion();

  // Scroll to top on view change (natural, not jarring).
  // In-form step changes don't change `viewKey`, so they won't trigger this.
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
  }, [viewKey, reduced]);

  if (reduced) {
    // Reduced motion: near-instant opacity change, no movement, no accent.
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={viewKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.08 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={viewKey}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{
          duration: 0.22,
          ease: [0.22, 1, 0.36, 1], // ease-out-quint - smooth, editorial
        }}
        style={{ position: "relative" }}
      >
        {/* Editorial accent bar - sweeps across the top of the content area briefly */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          exit={{ scaleX: 0, opacity: 0 }}
          transition={{ duration: 0.12, ease: "easeOut" }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "3px",
            background: "#E63946",
            transformOrigin: "left center",
            zIndex: 5,
            pointerEvents: "none",
          }}
        />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
