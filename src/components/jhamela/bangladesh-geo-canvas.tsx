"use client";

import * as React from "react";
import * as d3 from "d3";
import type { MapLocationSummaryDTO } from "@/lib/types";

interface BangladeshGeoCanvasProps {
  divisions: MapLocationSummaryDTO[];
  selectedDivisionId: string | null;
  onSelectDivision: (divId: string) => void;
  className?: string;
}

// Canonical Geo coordinates for Bangladesh 8 Administrative Divisions
const DIVISION_COORDINATES: Record<string, [number, number]> = {
  div_dhaka: [90.4125, 23.8103],
  div_chittagong: [91.7832, 22.3569],
  div_rajshahi: [88.6049, 24.3745],
  div_khulna: [89.5403, 22.8456],
  div_barishal: [90.3699, 22.701],
  div_sylhet: [91.8687, 24.8949],
  div_rangpur: [89.2444, 25.7439],
  div_mymensingh: [90.4074, 24.7471],
};

// Simplified Bangladesh polygon boundary coordinates [lng, lat]
const BANGLADESH_OUTLINE: [number, number][] = [
  [88.02, 26.63], [89.05, 26.35], [89.85, 25.95], [89.92, 25.18], [91.85, 25.15],
  [92.50, 24.95], [92.35, 24.15], [91.35, 23.95], [91.15, 23.45], [92.25, 22.45],
  [92.35, 21.45], [92.20, 20.75], [91.80, 21.45], [91.35, 22.15], [90.45, 21.85],
  [89.85, 21.75], [89.05, 21.65], [88.95, 22.55], [88.55, 23.45], [88.65, 24.45],
  [88.15, 24.95], [88.25, 25.65], [88.02, 26.63]
];

export function BangladeshGeoCanvas({
  divisions,
  selectedDivisionId,
  onSelectDivision,
  className = "",
}: BangladeshGeoCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [hoveredDiv, setHoveredDiv] = React.useState<MapLocationSummaryDTO | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const width = canvas.parentElement?.clientWidth || 600;
    const height = Math.min(520, Math.max(380, width * 0.75));
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.scale(dpr, dpr);

    // Mercator projection centered on Bangladesh
    const projection = d3
      .geoMercator()
      .center([90.35, 23.7])
      .scale(width * 4.8)
      .translate([width / 2, height / 2]);

    const pathGenerator = d3.geoPath().projection(projection).context(context);

    // Animation pulse phase
    let phase = 0;
    let animId: number;

    const render = () => {
      phase += 0.04;
      context.clearRect(0, 0, width, height);

      // 1. Draw Map Background Card
      context.fillStyle = "#FFFBF0";
      context.fillRect(0, 0, width, height);

      // 2. Draw Bangladesh Geo Boundary
      const feature: any = {
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [BANGLADESH_OUTLINE],
        },
      };

      context.beginPath();
      pathGenerator(feature);
      context.fillStyle = "#EDE6D6";
      context.fill();
      context.strokeStyle = "#0A0A0A";
      context.lineWidth = 2.5;
      context.stroke();

      // 3. Draw Halftone Dotted Grid inside Bangladesh
      for (let lng = 88.2; lng <= 92.4; lng += 0.25) {
        for (let lat = 20.8; lat <= 26.5; lat += 0.25) {
          const pt = projection([lng, lat]);
          if (pt) {
            context.beginPath();
            context.arc(pt[0], pt[1], 1.2, 0, 2 * Math.PI);
            context.fillStyle = "#0B3D2E";
            context.globalAlpha = 0.2;
            context.fill();
            context.globalAlpha = 1.0;
          }
        }
      }

      // 4. Draw Division Nodes & Heat Rings
      for (const div of divisions) {
        const coords = DIVISION_COORDINATES[div.id] || [90.4, 23.8];
        const pt = projection(coords);
        if (!pt) continue;

        const isSelected = selectedDivisionId === div.id;
        const score = div.jhamelaScore ?? 6.0;
        const color = score >= 7.0 ? "#E63946" : score >= 4.0 ? "#E8A33D" : "#2E7D5B";

        // Animated Outer Pulse Ring
        const pulseRadius = 14 + Math.sin(phase) * 4;
        context.beginPath();
        context.arc(pt[0], pt[1], pulseRadius, 0, 2 * Math.PI);
        context.fillStyle = color;
        context.globalAlpha = isSelected ? 0.35 : 0.18;
        context.fill();
        context.globalAlpha = 1.0;

        // Outer Border Ring
        context.beginPath();
        context.arc(pt[0], pt[1], isSelected ? 12 : 9, 0, 2 * Math.PI);
        context.fillStyle = color;
        context.fill();
        context.strokeStyle = "#0A0A0A";
        context.lineWidth = isSelected ? 3 : 2;
        context.stroke();

        // White Center Pin
        context.beginPath();
        context.arc(pt[0], pt[1], isSelected ? 4 : 3, 0, 2 * Math.PI);
        context.fillStyle = "#FFFFFF";
        context.fill();

        // Division Label Tag
        context.font = isSelected ? "bold 13px 'Hind Siliguri', sans-serif" : "bold 11px 'Hind Siliguri', sans-serif";
        context.textAlign = "center";
        context.fillStyle = "#0A0A0A";
        context.fillText(div.nameBn, pt[0], pt[1] + (isSelected ? 22 : 18));
      }

      animId = requestAnimationFrame(render);
    };

    render();

    // Mouse Move & Click handling
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      for (const div of divisions) {
        const coords = DIVISION_COORDINATES[div.id] || [90.4, 23.8];
        const pt = projection(coords);
        if (pt) {
          const dist = Math.hypot(pt[0] - x, pt[1] - y);
          if (dist <= 22) {
            onSelectDivision(div.id);
            break;
          }
        }
      }
    };

    canvas.addEventListener("click", handleClick);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("click", handleClick);
    };
  }, [divisions, selectedDivisionId, onSelectDivision]);

  return (
    <div className={`relative brutal-card p-2 bg-[var(--bg-surface)] border-brutal shadow-hard ${className}`}>
      <canvas ref={canvasRef} className="w-full h-auto cursor-pointer block rounded" />
      <div className="absolute bottom-3 left-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-bold font-body-bn text-[var(--fg-muted)] rounded shadow-hard-sm">
        ম্যাপের যে কোনো বিভাগে ক্লিক করে তথ্য দেখুন 📍
      </div>
    </div>
  );
}
