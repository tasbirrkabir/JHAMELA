import { NextRequest, NextResponse } from "next/server";
import { createAndSendDatabaseBackup } from "@/lib/telegram-backup";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const adminCode = process.env.ADMIN_CODE;

    // Check admin authorization
    if (adminCode && authHeader !== `Bearer ${adminCode}`) {
      const body = await req.json().catch(() => ({}));
      if (body.adminCode !== adminCode) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const result = await createAndSendDatabaseBackup();

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "Database backup created and dispatched to Telegram Backup Channel",
      result,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
