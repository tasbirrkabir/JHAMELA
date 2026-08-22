// GET /api/locations/upazilas?districtId=...&q=...
// Returns upazilas filtered by district. Optional search query.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const url = new URL(req.url);
  const districtId = url.searchParams.get("districtId");
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  if (!districtId) {
    return errorResponse("VALIDATION_ERROR", "districtId is required.");
  }

  const upazilas = await db.upazila.findMany({
    where: { districtId, active: true },
    orderBy: { nameEn: "asc" },
    select: { id: true, slug: true, nameBn: true, nameEn: true },
  });

  const filtered = q
    ? upazilas.filter((u) =>
        u.nameBn.toLowerCase().includes(q) ||
        u.nameEn.toLowerCase().includes(q)
      )
    : upazilas;

  return json({
    upazilas: filtered.map((u) => ({
      id: u.id, slug: u.slug, nameBn: u.nameBn, nameEn: u.nameEn,
    })),
  }, 200, { "cache-control": "public, max-age=3600" });
}
