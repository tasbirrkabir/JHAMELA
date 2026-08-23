// GET /api/health — health endpoint (ARCHITECTURE.md §13)
import { db } from "@/lib/db";
import { json } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

function sanitize(str: string): string {
  return str
    .replace(/postgresql:\/\/[^@\s]+@/g, "postgresql://[REDACTED]@")
    .replace(/postgres:[^@\s]+@/g, "postgres:[REDACTED]@")
    .replace(/:([^\s@:]+)@/g, ":[REDACTED]@")
    .replace(/aws-[^\s:]+/g, "[HOST]")
    .slice(0, 300);
}

export async function GET() {
  let dbOk = false;
  let errorDetail: string | undefined;

  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (err: unknown) {
    dbOk = false;
    errorDetail = sanitize(err instanceof Error ? err.stack || err.message : String(err));
  }

  return json({
    status: dbOk ? "ok" : "degraded",
    service: "JHAMELA",
    time: new Date().toISOString(),
    db: dbOk ? "ok" : "error",
    ...(errorDetail ? { detail: errorDetail } : {}),
  });
}
