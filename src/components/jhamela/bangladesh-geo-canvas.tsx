"use client";

import * as React from "react";
import { BANGLADESH_DIVISION_PATHS, BANGLADESH_MAP_VIEWBOX, type BangladeshDivisionPath } from "@/data/bangladesh-division-paths";
import type { MapLocationSummaryDTO } from "@/lib/types";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { MapPin } from "lucide-react";

interface BangladeshGeoCanvasProps {
  divisions: MapLocationSummaryDTO[];
  selectedDivisionId: string | null;
  onSelectDivision: (divId: string) => void;
  className?: string;
}

export function BangladeshGeoCanvas({
  divisions,
  selectedDivisionId,
  onSelectDivision,
  className = "",
}: BangladeshGeoCanvasProps) {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [mousePos, setMousePos] = React.useState<{ x: number; y: number } | null>(null);

  // Map backend division summary data by division ID
  const divisionDataMap = React.useMemo(() => {
    const map = new Map<string, MapLocationSummaryDTO>();
    for (const d of divisions) {
      map.set(d.id, d);
    }
    return map;
  }, [divisions]);

  const hoveredDiv = hoveredId ? divisionDataMap.get(hoveredId) : null;
  const hoveredPathMeta = hoveredId
    ? BANGLADESH_DIVISION_PATHS.find((p) => p.id === hoveredId)
    : null;

  return (
    <div className={`brutal-card p-4 bg-[var(--bg-surface)] border-brutal shadow-hard flex flex-col items-center justify-center relative select-none ${className}`}>
      {/* Map Header / Legend */}
      <div className="w-full flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border-strong)]/20 text-xs font-body-bn">
        <span className="font-bold text-[var(--fg-primary)] flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)] inline-block" />
          বিভাগীয় প্রশাসনিক মানচিত্র (ADM-1)
        </span>
        <span className="text-[11px] text-[var(--fg-muted)]">
          যেকোনো বিভাগে ক্লিক করুন
        </span>
      </div>

      {/* SVG Container with Exact Geographic Paths */}
      <div
        className="relative w-full max-w-[420px] aspect-[500/650] flex items-center justify-center"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }}
        onMouseLeave={() => {
          setHoveredId(null);
          setMousePos(null);
        }}
      >
        <svg
          viewBox={`0 0 ${BANGLADESH_MAP_VIEWBOX.width} ${BANGLADESH_MAP_VIEWBOX.height}`}
          className="w-full h-full object-contain filter drop-shadow-sm"
          role="img"
          aria-label="বাংলাদেশের প্রশাসনিক বিভাগসমূহের বাস্তব মানচিত্র"
        >
          <g>
            {BANGLADESH_DIVISION_PATHS.map((divPath: BangladeshDivisionPath) => {
              const divData = divisionDataMap.get(divPath.id);
              const isSelected = selectedDivisionId === divPath.id;
              const isHovered = hoveredId === divPath.id;
              const reportCount = divData?.reportCount || 0;
              const score = divData?.jhamelaScore;

              // Data-driven color palette
              let fillColor = "var(--bg-canvas)";
              if (isSelected) {
                fillColor = "var(--brand-primary)";
              } else if (isHovered) {
                fillColor = "var(--brand-accent)";
              } else if (reportCount > 0) {
                if (score != null && score >= 7.0) {
                  fillColor = "#fee2e2"; // subtle red
                } else if (score != null && score >= 4.0) {
                  fillColor = "#fef3c7"; // subtle amber
                } else {
                  fillColor = "#e0f2fe"; // subtle blue
                }
              }

              const strokeColor = isSelected
                ? "var(--brand-accent)"
                : isHovered
                ? "var(--fg-primary)"
                : "var(--border-strong)";

              const strokeWidth = isSelected ? 3.5 : isHovered ? 2.5 : 1.5;

              return (
                <g key={divPath.id} className="cursor-pointer">
                  {/* Division Boundary Geographic Path */}
                  <path
                    d={divPath.path}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    onClick={() => onSelectDivision(divPath.id)}
                    onMouseEnter={() => setHoveredId(divPath.id)}
                    className="transition-colors duration-150 focus:outline-none"
                    tabIndex={0}
                    role="button"
                    aria-label={`${divPath.nameBn} বিভাগ, মোট রিপোর্ট: ${reportCount}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectDivision(divPath.id);
                      }
                    }}
                  />

                  {/* Centroid Geographic Label */}
                  <g
                    transform={`translate(${divPath.labelX}, ${divPath.labelY})`}
                    className="pointer-events-none select-none"
                  >
                    <text
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className={`font-body-bn text-[13px] font-black tracking-wide ${
                        isSelected
                          ? "fill-white font-black"
                          : isHovered
                          ? "fill-white font-black"
                          : "fill-[var(--fg-primary)]"
                      }`}
                      style={{
                        paintOrder: "stroke",
                        stroke: isSelected || isHovered ? "rgba(0,0,0,0.6)" : "var(--bg-surface)",
                        strokeWidth: isSelected || isHovered ? 3 : 2.5,
                        strokeLinejoin: "round",
                      }}
                    >
                      {divPath.nameBn}
                    </text>

                    {/* Report count mini-badge */}
                    {reportCount > 0 && (
                      <text
                        y={14}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className={`font-latin text-[10px] font-bold ${
                          isSelected || isHovered ? "fill-white" : "fill-[var(--brand-accent)]"
                        }`}
                        style={{
                          paintOrder: "stroke",
                          stroke: isSelected || isHovered ? "rgba(0,0,0,0.8)" : "var(--bg-surface)",
                          strokeWidth: 2,
                        }}
                      >
                        {toBnDigits(reportCount)} রিপোর্ট
                      </text>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Dynamic Hover Tooltip */}
        {hoveredId && mousePos && hoveredPathMeta && (
          <div
            className="pointer-events-none absolute z-30 transform -translate-x-1/2 -translate-y-full mb-3 brutal-card-sm p-2.5 bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] shadow-hard text-left"
            style={{
              left: `${mousePos.x}px`,
              top: `${mousePos.y}px`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="font-body-bn text-xs font-bold text-[var(--fg-primary)] flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                {hoveredPathMeta.nameBn} বিভাগ
              </span>
            </div>
            <div className="font-body-bn text-[11px] space-y-0.5 text-[var(--fg-muted)]">
              <div>
                রিপোর্ট:{" "}
                <strong className="text-[var(--fg-primary)] font-latin">
                  {toBnDigits(hoveredDiv?.reportCount || 0)} টি
                </strong>
              </div>
              <div>
                ঝামেলা স্কোর:{" "}
                <strong className="text-[var(--brand-accent)] font-latin">
                  {hoveredDiv?.jhamelaScore != null
                    ? `${toBnDigits(hoveredDiv.jhamelaScore)}/১০`
                    : "তথ্য সংগ্রহাধীন"}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Map Source Attribution */}
      <div className="w-full text-center mt-3 pt-2 border-t border-[var(--border-strong)]/10 text-[10px] font-body-bn text-[var(--fg-muted)]">
        ভৌগোলিক সীমানা তথ্যসূত্র: <span className="font-latin font-semibold">geoBoundaries BGD ADM-1 (Open License)</span>
      </div>
    </div>
  );
}
