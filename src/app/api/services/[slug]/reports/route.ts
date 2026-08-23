// GET /api/services/[slug]/reports?location=<slug>&cursor=<id>&limit=20
// Public, moderated report summaries only (cursor pagination).
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getClientIp, errorResponse, json, toReportDTO } from "@/lib/server-utils";
import { searchRateLimit } from "@/lib/anti-abuse";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) return errorResponse("RATE_LIMITED", "Too many requests.", undefined, 429);

  const { slug } = await params;
  const url = new URL(req.url);
  const locationSlug = url.searchParams.get("location");
  const cursor = url.searchParams.get("cursor");
  const limit = Math.min(50, Number(url.searchParams.get("limit") ?? 20));

  const service = await db.service.findUnique({ where: { slug }, select: { id: true } });
  if (!service) return errorResponse("NOT_FOUND", "Service not found.", undefined, 404);

  let locationId: string | undefined;
  if (locationSlug && locationSlug !== "all") {
    const loc = await db.location.findUnique({ where: { slug: locationSlug }, select: { id: true } });
    if (!loc) return errorResponse("NOT_FOUND", "Location not found.", undefined, 404);
    locationId = loc.id;
  }

  const reports = await db.report.findMany({
    where: {
      serviceId: service.id,
      moderationStatus: "approved",
      ...(locationId ? { locationId } : {}),
    },
    include: { service: true, location: true },
    orderBy: { submittedAt: "desc" },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = reports.length > limit;
  const items = reports.slice(0, limit).map(toReportDTO);
  const nextCursor = hasMore ? items[items.length - 1]?.id : null;

  return json({ reports: items, nextCursor });
}
