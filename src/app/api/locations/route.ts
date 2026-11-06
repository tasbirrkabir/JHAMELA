// GET /api/locations?q=... - list Bangladesh locations (for selectors + search)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json, toLocationDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const limit = Math.min(100, Number(url.searchParams.get("limit") ?? 100));

  const locations = await db.location.findMany({
    where: q
      ? {
          OR: [
            { division: { contains: q } },
            { divisionBn: { contains: q } },
            { district: { contains: q } },
            { districtBn: { contains: q } },
            { slug: { contains: q.toLowerCase() } },
          ],
        }
      : undefined,
    orderBy: [{ division: "asc" }, { district: "asc" }],
    take: limit,
  });

  return json({ locations: locations.map(toLocationDTO) });
}
