// POST /api/telegram/webhook
// Telegram Webhook endpoint for receiving inline moderation callback actions.
// Verifies webhook secret token (if configured) and executes secure moderation actions.

import { NextRequest, NextResponse } from "next/server";
import { processTelegramModerationAction } from "@/lib/telegram";
import { processWorkplaceCallback } from "@/lib/telegram-workplace";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // 1. Verify Telegram Webhook Secret Token
    const rawSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.replace(/["'\r\n]/g, "").trim();
    const configuredSecret = (rawSecret
      ? rawSecret.replace(/[^a-zA-Z0-9_-]/g, "").replace(/^[-_]+/, "")
      : undefined) || "jhamela_webhook_secret_2026";

    if (configuredSecret) {
      const headerSecret = req.headers.get("x-telegram-bot-api-secret-token")?.trim();
      if (headerSecret !== configuredSecret) {
        console.warn("[Telegram Webhook] Invalid or missing secret token received");
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    // 2. Parse Telegram Update payload
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
    }

    // 3. Handle Callback Query (Inline Keyboard actions)
    if (body.callback_query) {
      const cb = body.callback_query;
      const callbackQueryId = cb.id;
      const data = cb.data || "";
      const chatId = cb.message?.chat?.id;
      const messageId = cb.message?.message_id;
      const originalText = cb.message?.text;
      const fromUser = cb.from;

      if (!callbackQueryId || !chatId || !data) {
        return NextResponse.json({ ok: true, ignored: "incomplete_callback" });
      }

      // Workplace report callbacks
      if (data.startsWith("wp_app_") || data.startsWith("wp_rej_")) {
        const result = await processWorkplaceCallback({
          callbackQueryId,
          chatId,
          messageId,
          originalText,
          data,
          fromUser,
        });
        return NextResponse.json({ ok: true, result });
      }

      // Process public service report moderation action securely
      const result = await processTelegramModerationAction({
        callbackQueryId,
        chatId,
        messageId,
        originalText,
        data,
        fromUser,
      });

      return NextResponse.json({ ok: true, result });
    }

    // Acknowledge other update types gracefully
    return NextResponse.json({ ok: true, ignored: "unsupported_update_type" });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "internal_error";
    console.error("[Telegram Webhook] Error processing update:", msg);
    // Always return HTTP 200 to Telegram so it does not retry failed edge cases indefinitely
    return NextResponse.json({ ok: false, error: "handled_exception" }, { status: 200 });
  }
}

// Reject other HTTP methods
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
