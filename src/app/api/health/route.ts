// GET /api/health — health endpoint (ARCHITECTURE.md §13)
import { db } from "@/lib/db";
import { json } from "@/lib/server-utils";

export async function GET() {
  let dbOk = false;
  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch {
    dbOk = false;
  }
  return json({
    status: dbOk ? "ok" : "degraded",
    service: "JHAMELA",
    time: new Date().toISOString(),
    db: dbOk ? "ok" : "error",
  });
}
