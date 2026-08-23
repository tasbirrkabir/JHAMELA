// GET /api/locations/districts?divisionId=...&q=...
// Returns districts filtered by division. Optional search query (Bangla/English/aliases).
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const url = new URL(req.url);
  const divisionId = url.searchParams.get("divisionId");
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  if (!divisionId) {
    return errorResponse("VALIDATION_ERROR", "divisionId is required.");
  }

  try {
    const districts = await db.district.findMany({
      where: { divisionId, active: true },
      orderBy: { nameEn: "asc" },
      select: { id: true, slug: true, nameBn: true, nameEn: true, aliasesBn: true, aliasesEn: true },
    });

    // Filter by search query if provided
    const filtered = q
      ? districts.filter((d) => {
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
          return (
            d.nameBn.toLowerCase().includes(q) ||
            d.nameEn.toLowerCase().includes(q) ||
            aliasesBn.some((a) => a.toLowerCase().includes(q)) ||
            aliasesEn.some((a) => a.toLowerCase().includes(q))
          );
        })
      : districts;

    return json({
      districts: filtered.map((d) => {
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
    console.error("[API districts] Query error:", err instanceof Error ? err.message : "Unknown error");
    return errorResponse("INTERNAL_ERROR", "Failed to retrieve districts.", undefined, 500);
  }
}
