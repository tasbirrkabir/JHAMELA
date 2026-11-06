"use client";

// JHAMELA - Skeleton primitives
// Neo-brutalist loading states. Subtle pulse (not flashy shimmer).
// Respects prefers-reduced-motion (static fade instead of animation).

import * as React from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";

// Base skeleton block - subtle pulsing background
function SkeletonBlock({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const reduced = usePrefersReducedMotion();
  return (
    <div
      className={cn(
        "bg-[var(--bg-muted-surface)] border border-[var(--border-strong)]/15",
        reduced ? "opacity-60" : "animate-pulse",
        className
      )}
      style={style}
    />
  );
}

// Single line of skeleton text
export function SkeletonText({ width = "100%", className }: { width?: string; className?: string }) {
  return <SkeletonBlock className={cn("h-3 rounded-sm", className)} style={{ width }} />;
}

// Card-shaped skeleton (for service cards, report cards)
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("brutal-card-sm p-4 space-y-3", className)}>
      <div className="flex justify-between">
        <div className="space-y-2 flex-1">
          <SkeletonBlock className="h-4 w-2/3 rounded-sm" />
          <SkeletonBlock className="h-3 w-1/3 rounded-sm" />
        </div>
        <SkeletonBlock className="h-4 w-8 rounded-sm" />
      </div>
      <div className="flex gap-2 pt-2">
        <SkeletonBlock className="h-6 w-20 rounded-full" />
        <SkeletonBlock className="h-6 w-16 rounded-full" />
      </div>
    </div>
  );
}

// Metric card skeleton (for stat cards on service page)
export function SkeletonMetric({ className }: { className?: string }) {
  return (
    <div className={cn("brutal-card-sm p-4 space-y-2", className)}>
      <SkeletonBlock className="h-3 w-20 rounded-sm" />
      <SkeletonBlock className="h-8 w-16 rounded-sm" />
      <SkeletonBlock className="h-3 w-12 rounded-sm" />
    </div>
  );
}

// Report card skeleton (for report listing on service page)
export function SkeletonReportCard({ className }: { className?: string }) {
  return (
    <div className={cn("brutal-card-sm p-4 space-y-3", className)}>
      <div className="flex justify-between">
        <SkeletonBlock className="h-4 w-40 rounded-sm" />
        <SkeletonBlock className="h-3 w-16 rounded-sm" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-8 rounded-sm" />
        ))}
      </div>
      <SkeletonBlock className="h-3 w-full rounded-sm" />
    </div>
  );
}

// Table row skeleton (for admin queue/table)
export function SkeletonTableRow({ columns = 5 }: { columns?: number }) {
  return (
    <div className="flex items-center gap-2 border-b border-[var(--border-strong)]/15 px-3 py-2.5">
      {Array.from({ length: columns }).map((_, i) => (
        <SkeletonBlock key={i} className="h-4 rounded-sm flex-1" />
      ))}
    </div>
  );
}

// Generic skeleton block (for custom layouts)
export function Skeleton({ className, width, height }: { className?: string; width?: string; height?: string }) {
  return <SkeletonBlock className={cn("rounded-sm", className)} style={{ width, height }} />;
}
