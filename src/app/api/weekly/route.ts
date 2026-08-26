import { NextRequest } from "next/server";
import { getWeeklyReportData } from "@/lib/weekly-report";
import { json, errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET(req: NextRequest) {
  try {
    const data = await getWeeklyReportData();
    return json({ report: data });
  } catch (err: unknown) {
    console.error("[API weekly] Error:", err instanceof Error ? err.message : "Unknown");
    return errorResponse("INTERNAL_ERROR", "Failed to compile weekly report.", undefined, 500);
  }
}
