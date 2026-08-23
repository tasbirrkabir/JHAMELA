// GET /api/health — health endpoint (ARCHITECTURE.md §13)
import { db } from "@/lib/db";
import { json } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

function sanitizeMessage(msg: string): string {
  return msg
    .replace(/postgresql:\/\/[^@\s]+@/g, "postgresql://[REDACTED]@")
    .replace(/postgres:[^@\s]+@/g, "postgres:[REDACTED]@")
    .replace(/:([^\s@:]+)@/g, ":[REDACTED]@")
    .replace(/aws-[^\s:]+/g, "[HOST]")
    .split("\n")[0]
    .slice(0, 200);
}

export async function GET() {
  let dbOk = false;
  let dbErrorName: string | undefined;
  let dbErrorCode: string | undefined;
  let dbErrorSummary: string | undefined;

  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (err: any) {
    dbOk = false;
    dbErrorName = err?.name || "Error";
    dbErrorCode = err?.code || (err?.constructor?.name ?? "UNKNOWN");
    if (err?.message) {
      dbErrorSummary = sanitizeMessage(String(err.message));
    }
  }

  return json({
    status: dbOk ? "ok" : "degraded",
    service: "JHAMELA",
    time: new Date().toISOString(),
    db: dbOk ? "ok" : "error",
    ...(dbErrorName ? { errorName: dbErrorName, errorCode: dbErrorCode, errorSummary: dbErrorSummary } : {}),
  });
}
