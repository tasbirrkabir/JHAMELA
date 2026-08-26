// GET /api/clusters — list active issue clusters
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureSeedClusters } from "@/lib/clustering";
import { json, errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeedClusters();

    const url = new URL(req.url);
    const category = url.searchParams.get("category");
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

    const whereClause: any = { status: "active" };
    if (category) {
      whereClause.categorySlug = category;
    }

    const clusters = await db.issueCluster.findMany({
      where: whereClause,
      orderBy: { affectedCount: "desc" },
      take: 50,
    });

    const filtered = q
      ? clusters.filter(
          (c) =>
            c.titleBn.toLowerCase().includes(q) ||
            c.titleEn.toLowerCase().includes(q) ||
            (c.summaryBn && c.summaryBn.toLowerCase().includes(q)) ||
            (c.keywords && c.keywords.toLowerCase().includes(q))
        )
      : clusters;

    return json({
      clusters: filtered.map((c) => ({
        id: c.id,
        slug: c.slug,
        titleBn: c.titleBn,
        titleEn: c.titleEn,
        summaryBn: c.summaryBn,
        summaryEn: c.summaryEn,
        categorySlug: c.categorySlug,
        affectedCount: c.affectedCount,
        severity: c.severity,
        jhamelaScore: c.jhamelaScore,
        status: c.status,
        keywords: (() => { try { return JSON.parse(c.keywords || "[]"); } catch { return []; } })(),
        tags: (() => { try { return JSON.parse(c.tags || "[]"); } catch { return []; } })(),
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      })),
    });
  } catch (err: unknown) {
    console.error("[API clusters] Error:", err instanceof Error ? err.message : "Unknown");
    return errorResponse("INTERNAL_ERROR", "Failed to load issue clusters.", undefined, 500);
  }
}
