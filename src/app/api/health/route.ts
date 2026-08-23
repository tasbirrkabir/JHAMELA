// GET /api/health — health endpoint (ARCHITECTURE.md §13)
import { db } from "@/lib/db";
import { json } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbOk = false;
  let dbErrorName: string | undefined;
  let dbErrorCode: string | undefined;

  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (err: any) {
    dbOk = false;
    dbErrorName = err?.name || "Error";
    dbErrorCode = err?.code || (err?.constructor?.name ?? "UNKNOWN");
  }

  return json({
    status: dbOk ? "ok" : "degraded",
    service: "JHAMELA",
    time: new Date().toISOString(),
    db: dbOk ? "ok" : "error",
    ...(dbErrorName ? { errorName: dbErrorName, errorCode: dbErrorCode } : {}),
  });
}
