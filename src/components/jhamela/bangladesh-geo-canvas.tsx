"use client";

import * as React from "react";
import type { MapLocationSummaryDTO } from "@/lib/types";
import { toBnDigits } from "@/components/jhamela/ui-primitives";

interface BangladeshGeoCanvasProps {
  divisions: MapLocationSummaryDTO[];
  selectedDivisionId: string | null;
  onSelectDivision: (divId: string) => void;
  className?: string;
}

// Normalized coordinate centers for the 8 administrative divisions (% of width/height)
const DIVISION_POSITIONS: Record<string, { x: number; y: number; nameBn: string }> = {
  div_dhaka: { x: 50, y: 52, nameBn: "ঢাকা" },
  div_chittagong: { x: 74, y: 68, nameBn: "চট্টগ্রাম" },
  div_sylhet: { x: 78, y: 34, nameBn: "সিলেট" },
  div_rajshahi: { x: 26, y: 40, nameBn: "রাজশাহী" },
  div_khulna: { x: 34, y: 72, nameBn: "খুলনা" },
  div_barishal: { x: 52, y: 78, nameBn: "বরিশাল" },
  div_rangpur: { x: 30, y: 20, nameBn: "রংপুর" },
  div_mymensingh: { x: 52, y: 34, nameBn: "ময়মনসিংহ" },
};

export function BangladeshGeoCanvas({
  divisions,
  selectedDivisionId,
  onSelectDivision,
  className = "",
}: BangladeshGeoCanvasProps) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const divisionDataMap = React.useMemo(() => {
    const map = new Map<string, MapLocationSummaryDTO>();
    for (const d of divisions) {
      map.set(d.id, d);
    }
    return map;
  }, [divisions]);

  return (
    <div className={`brutal-card p-4 bg-[var(--bg-surface)] border-brutal shadow-hard flex flex-col items-center justify-center relative select-none ${className}`}>
      {/* SVG Map Container */}
      <div className="relative w-full max-w-[480px] aspect-[4/5] bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg p-2 overflow-hidden">
        {/* Stylized Bangladesh Silhouette Vector Background */}
        <svg
          viewBox="0 0 500 600"
          className="w-full h-full object-contain pointer-events-none opacity-20 dark:opacity-30"
          aria-hidden="true"
        >
          <path
            d="M 120 40 Q 180 30 220 50 Q 260 20 300 45 Q 380 40 430 110 Q 460 180 450 250 Q 430 310 400 340 Q 420 420 440 500 Q 400 580 370 540 Q 330 450 300 480 Q 250 560 210 540 Q 160 520 130 460 Q 80 400 90 320 Q 50 260 70 180 Q 80 100 120 40 Z"
            fill="var(--brand-primary)"
            stroke="var(--border-strong)"
            strokeWidth="8"
          />
        </svg>

        {/* Division Interactive Pins & Buttons */}
        {Object.entries(DIVISION_POSITIONS).map(([divId, pos]) => {
          const divData = divisionDataMap.get(divId);
          const isSelected = selectedDivisionId === divId;
          const isHovered = hoveredId === divId;
          const reportCount = divData?.reportCount || 0;
          const score = divData?.jhamelaScore;

          const badgeBg =
            score != null && score >= 7.0
              ? "bg-[var(--state-danger)] text-white"
              : score != null && score >= 4.0
              ? "bg-[var(--state-warning)] text-black"
              : "bg-[var(--brand-primary)] text-white";

          return (
            <button
              key={divId}
              type="button"
              onClick={() => onSelectDivision(divId)}
              onMouseEnter={() => setHoveredId(divId)}
              onMouseLeave={() => setHoveredId(null)}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 focus:outline-none group z-10`}
              aria-label={`${pos.nameBn} বিভাগ — ${reportCount} টি রিপোর্ট`}
            >
              {/* Pulse ring when selected or has reports */}
              <div
                className={`relative flex items-center justify-center p-2 rounded-full border-2 transition-transform ${
                  isSelected
                    ? "scale-110 border-black bg-[var(--brand-accent)] shadow-hard"
                    : isHovered
                    ? "scale-105 border-[var(--brand-accent)] bg-[var(--bg-surface)] shadow-hard-sm"
                    : "border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-hard-sm"
                }`}
              >
                {/* Center Pin Indicator */}
                <div
                  className={`h-3.5 w-3.5 rounded-full ${
                    isSelected ? "bg-white animate-pulse" : badgeBg
                  }`}
                />

                {/* Division Title Tag */}
                <div className="ml-1.5 pr-1 font-body-bn text-xs font-black whitespace-nowrap text-[var(--fg-primary)] flex items-center gap-1">
                  <span>{pos.nameBn}</span>
                  {reportCount > 0 && (
                    <span className="font-latin text-[10px] px-1 rounded bg-[var(--brand-accent)] text-white font-bold">
                      {toBnDigits(reportCount)}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {/* Bottom Helper */}
        <div className="absolute bottom-2 left-2 right-2 text-center bg-[var(--bg-surface)]/90 backdrop-blur-xs border border-[var(--border-strong)] py-1 px-2 rounded text-[11px] font-bold font-body-bn text-[var(--fg-muted)]">
          📍 যে কোনো বিভাগের পিনে ক্লিক করে বিস্তারিত তথ্য দেখুন
        </div>
      </div>
    </div>
  );
}
