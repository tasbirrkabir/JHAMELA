// GET /api/locations/divisions - list all 8 divisions (with bilingual names + aliases)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  try {
    const divisions = await db.division.findMany({
      where: { active: true },
      orderBy: { nameEn: "asc" },
      select: { id: true, slug: true, nameBn: true, nameEn: true, aliasesBn: true, aliasesEn: true },
    });

    return json({
      divisions: divisions.map((d) => {
        let aliasesBn: string[] = [];
        let aliasesEn: string[] = [];
        try {
          aliasesBn = JSON.parse(d.aliasesBn || "[]");
        } catch {
          aliasesBn = [];
        }
        try {
          aliasesEn = JSON.parse(d.aliasesEn || "[]");
        } catch {
          aliasesEn = [];
        }
        return {
          id: d.id, slug: d.slug, nameBn: d.nameBn, nameEn: d.nameEn,
          aliasesBn,
          aliasesEn,
        };
      }),
    }, 200, { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" });
  } catch (err: unknown) {
    console.error("[API divisions] Query error:", err instanceof Error ? err.message : "Unknown error");
    return errorResponse("INTERNAL_ERROR", "Failed to retrieve divisions.", undefined, 500);
  }
}
