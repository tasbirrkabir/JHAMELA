// JHAMELA - Bangladesh silhouette + crowd positioning engine
// The crowd figures ARE the visible country - no empty polygon outline is the main visual.
// A subtle hidden positioning guide (the silhouette path) is used internally to place figures.

// ---------------------------------------------------------------------------
// Accurate Bangladesh silhouette in a 0..400 x 0..380 viewBox.
// Based on Bangladesh's recognizable geographic outline:
//   - Wide rectangular north (Rajshahi/Rangpur belt)
//   - NW notch (Indian territory inset near Dinajpur)
//   - NE bulge (Sylhet/Mymensingh hills)
//   - SE taper (Chittagong/Cox's Bazar narrow strip)
//   - South coast curve (Bay of Bengal)
//   - SW Sundarbans delta curve
// Coordinates hand-tuned for visual recognizability.
// ---------------------------------------------------------------------------
export const BANGLADESH_PATH =
  "M 95 80 L 88 65 L 130 55 L 180 50 L 235 52 L 280 62 L 305 50 L 325 60 " +
  "L 320 95 L 308 125 L 328 158 L 348 192 L 358 228 L 362 262 L 350 292 " +
  "L 328 308 L 305 296 L 282 316 L 252 342 L 218 358 L 178 360 L 138 350 " +
  "L 102 330 L 78 302 L 65 268 L 58 232 L 60 195 L 68 158 L 80 122 L 88 100 Z";

export const SILHOUETTE_VIEWBOX = { w: 400, h: 380 };

// Polygon points for point-in-polygon testing (matches BANGLADESH_PATH)
const SILHOUETTE_POLY: number[][] = [
  [95, 80], [88, 65], [130, 55], [180, 50], [235, 52], [280, 62], [305, 50], [325, 60],
  [320, 95], [308, 125], [328, 158], [348, 192], [358, 228], [362, 262], [350, 292],
  [328, 308], [305, 296], [282, 316], [252, 342], [218, 358], [178, 360], [138, 350],
  [102, 330], [78, 302], [65, 268], [58, 232], [60, 195], [68, 158], [80, 122], [88, 100],
];

const BOUNDS = { minX: 58, maxX: 362, minY: 50, maxY: 360 };

function pointInPolygon(x: number, y: number, poly: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// Seeded PRNG for stable positions
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FigurePosition {
  x: number;
  y: number;
  /** final settled position inside the Bangladesh silhouette */
  startX: number;
  startY: number;
  /** scattered entry position (outside the silhouette, to the left) */
  variantIndex: number;
}

// Generate figure positions inside the Bangladesh silhouette.
// count = how many figures to place (driven by visualDensity, NOT raw report count).
// Uses a jittered hex grid + point-in-polygon so figures fill the country shape.
export function generateCrowdPositions(count: number, seed = 42): FigurePosition[] {
  if (count <= 0) return [];
  const rng = mulberry32(seed);
  const positions: FigurePosition[] = [];
  const { minX, maxX, minY, maxY } = BOUNDS;
  const spacing = 16;
  let row = 0;
  let y = minY + 8;
  let placed = 0;
  // First pass: hex-grid fill inside the polygon
  while (y < maxY && placed < count) {
    const xOff = row % 2 === 0 ? 0 : spacing / 2;
    let x = minX + 8 + xOff;
    while (x < maxX && placed < count) {
      const jx = x + (rng() - 0.5) * 3;
      const jy = y + (rng() - 0.5) * 3;
      if (pointInPolygon(jx, jy, SILHOUETTE_POLY)) {
        // Scattered entry: start to the LEFT of the panel, at a random Y near this figure
        const entryX = -20 - rng() * 60; // off-screen left
        const entryY = jy + (rng() - 0.5) * 40;
        positions.push({
          x: jx,
          y: jy,
          startX: entryX,
          startY: entryY,
          variantIndex: placed,
        });
        placed++;
      }
      x += spacing;
    }
    y += spacing * 0.866;
    row++;
  }
  return positions;
}

// Curved motion path from entry point to settled position.
// Returns a cubic-bezier SVG path string (organic curve, not a straight line).
export function motionPath(fig: FigurePosition): string {
  const { startX, startY, x, y } = fig;
  // Control points: pull the curve slightly upward then toward the target
  const cp1x = startX + (x - startX) * 0.35;
  const cp1y = startY - 30 + (y - startY) * 0.1;
  const cp2x = startX + (x - startX) * 0.7;
  const cp2y = y - 15;
  return `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
}

// Visual density: derived from real approved report count.
// Maps report count → number of figures to render.
// NOT a report count - a visualization parameter. Capped for performance + aesthetics.
//   0 reports  → 0 figures (empty state shows faint outline)
//   1-10       → 12-40 figures (emerging)
//   11-50      → 40-80 figures
//   51-200     → 80-120 figures
//   201+       → 120 figures (cap)
export function computeVisualDensity(approvedReportCount: number): number {
  if (approvedReportCount <= 0) return 0;
  if (approvedReportCount <= 10) return Math.round(12 + (approvedReportCount / 10) * 28);
  if (approvedReportCount <= 50) return Math.round(40 + ((approvedReportCount - 10) / 40) * 40);
  if (approvedReportCount <= 200) return Math.round(80 + ((approvedReportCount - 50) / 150) * 40);
  return 120;
}
