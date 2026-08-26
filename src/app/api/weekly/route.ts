// GET /api/weekly — returns the computed weekly intelligence digest for Bangladesh
import { NextRequest } from "next/server";
import { getWeeklyReportData } from "@/lib/weekly-report";
import { ensureSeedClusters } from "@/lib/clustering";
import { json, errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureSeedClusters();
    const data = await getWeeklyReportData();
    return json({ report: data });
  } catch (err: unknown) {
    console.error("[API weekly] Error:", err instanceof Error ? err.message : "Unknown");
    return errorResponse("INTERNAL_ERROR", "Failed to compile weekly report.", undefined, 500);
  }
}
