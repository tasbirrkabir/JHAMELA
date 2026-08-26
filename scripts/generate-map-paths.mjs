import * as d3 from "d3";
import * as fs from "fs";

const geojson = JSON.parse(fs.readFileSync("src/data/bangladesh-divisions.geojson.json", "utf8"));

const width = 500;
const height = 650;
const padding = 20;

const minLon = 88.01;
const maxLon = 92.68;
const minLat = 20.62;
const maxLat = 26.63;

const scaleX = (width - 2 * padding) / (maxLon - minLon);
const scaleY = (height - 2 * padding) / (maxLat - minLat);
const scale = Math.min(scaleX, scaleY);

const offsetX = padding + (width - 2 * padding - (maxLon - minLon) * scale) / 2;
const offsetY = padding + (height - 2 * padding - (maxLat - minLat) * scale) / 2;

function project([lon, lat]) {
  const x = offsetX + (lon - minLon) * scale;
  const y = height - (offsetY + (lat - minLat) * scale);
  return [x, y];
}

const customTransform = d3.geoTransform({
  point: function(x, y) {
    const [px, py] = project([x, y]);
    this.stream.point(px, py);
  }
});

const pathGenerator = d3.geoPath(customTransform);

const DIV_MAP = {
  "Dhaka": { id: "div_dhaka", slug: "dhaka", nameBn: "ঢাকা", nameEn: "Dhaka", labelOffset: [0, 5] },
  "Chittagong": { id: "div_chittagong", slug: "chittagong", nameBn: "চট্টগ্রাম", nameEn: "Chattogram", labelOffset: [0, -20] },
  "Sylhet": { id: "div_sylhet", slug: "sylhet", nameBn: "সিলেট", nameEn: "Sylhet", labelOffset: [0, 0] },
  "Rajshani": { id: "div_rajshahi", slug: "rajshahi", nameBn: "রাজশাহী", nameEn: "Rajshahi", labelOffset: [0, 0] },
  "Rangpur": { id: "div_rangpur", slug: "rangpur", nameBn: "রংপুর", nameEn: "Rangpur", labelOffset: [0, 0] },
  "Mymensingh": { id: "div_mymensingh", slug: "mymensingh", nameBn: "ময়মনসিংহ", nameEn: "Mymensingh", labelOffset: [0, 0] },
  "Khulna": { id: "div_khulna", slug: "khulna", nameBn: "খুলনা", nameEn: "Khulna", labelOffset: [0, 0] },
  "Barisal": { id: "div_barishal", slug: "barishal", nameBn: "বরিশাল", nameEn: "Barishal", labelOffset: [0, 0] }
};

const output = geojson.features.map(f => {
  const shapeName = f.properties.shapeName;
  const meta = DIV_MAP[shapeName];
  const svgPath = pathGenerator(f);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  function scan(coords) {
    if (typeof coords[0] === "number") {
      const [px, py] = project(coords);
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    } else {
      coords.forEach(scan);
    }
  }
  scan(f.geometry.coordinates);

  const center = [
    Math.round((minX + maxX) / 2 + (meta.labelOffset ? meta.labelOffset[0] : 0)),
    Math.round((minY + maxY) / 2 + (meta.labelOffset ? meta.labelOffset[1] : 0))
  ];

  return {
    id: meta.id,
    slug: meta.slug,
    nameBn: meta.nameBn,
    nameEn: meta.nameEn,
    iso: f.properties.shapeISO,
    path: svgPath,
    labelX: center[0],
    labelY: center[1]
  };
});

const fileContent = `/**
 * Bangladesh Administrative Divisions (ADM1) Geographic Boundary Paths
 * 
 * Source: geoBoundaries Open Database (geoBoundaries-BGD-ADM1)
 * Source URL: https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM1/
 * License: CC0 1.0 Universal (CC0 1.0) Public Domain Dedication
 * Projection: EPSG:4326 to WGS 84 / Web Mercator centered on Bangladesh bounds [88.01°E - 92.68°E, 20.62°N - 26.63°N]
 * ViewBox: 0 0 500 650
 */

export interface BangladeshDivisionPath {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  iso: string;
  path: string;
  labelX: number;
  labelY: number;
}

export const BANGLADESH_MAP_VIEWBOX = {
  width: 500,
  height: 650,
};

export const BANGLADESH_DIVISION_PATHS: BangladeshDivisionPath[] = ${JSON.stringify(output, null, 2)};
`;

fs.writeFileSync("src/data/bangladesh-division-paths.ts", fileContent);
console.log("Successfully generated clean geographic SVG paths in src/data/bangladesh-division-paths.ts!");
