// GET /api/locations/divisions — list all 8 divisions (with bilingual names + aliases)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const divisions = await db.division.findMany({
    where: { active: true },
    orderBy: { nameEn: "asc" },
    select: { id: true, slug: true, nameBn: true, nameEn: true, aliasesBn: true, aliasesEn: true },
  });

  return json({
    divisions: divisions.map((d) => ({
      id: d.id, slug: d.slug, nameBn: d.nameBn, nameEn: d.nameEn,
      aliasesBn: JSON.parse(d.aliasesBn || "[]") as string[],
      aliasesEn: JSON.parse(d.aliasesEn || "[]") as string[],
    })),
  }, 200, { "cache-control": "public, max-age=3600" });
}
