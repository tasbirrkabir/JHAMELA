// GET /api/admin/setup-telegram?code=<ADMIN_CODE>&secret=<OPTIONAL_SECRET>
// Cloud-side Telegram webhook setup tool.
// Executes directly from Vercel AWS Lambda to bypass local ISP blocks on api.telegram.org.

import { NextRequest, NextResponse } from "next/server";
import { checkAdminAuth } from "@/lib/admin-auth";
import { getAdminBaseUrl } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = checkAdminAuth(req);
  if (!auth.authorized) return auth.response!;

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) {
    return NextResponse.json({ error: "TELEGRAM_BOT_TOKEN is not configured in Vercel" }, { status: 500 });
  }

  const baseUrl = getAdminBaseUrl();
  const webhookUrl = `${baseUrl}/api/telegram/webhook`;

  const url = new URL(req.url);
  const querySecret = url.searchParams.get("secret");

  // Determine secret token: query param > env > default clean token
  let rawSecret = (querySecret || process.env.TELEGRAM_WEBHOOK_SECRET || "jhamela_webhook_secret_2026").trim();
  let secretToken = rawSecret.replace(/[^a-zA-Z0-9_-]/g, "").replace(/^[-_]+/, "");

  if (!secretToken || secretToken.length < 1) {
    secretToken = "jhamela_webhook_secret_2026";
  }

  try {
    // 1. Call Telegram setWebhook
    const setRes = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: secretToken,
        allowed_updates: ["callback_query", "message"],
        drop_pending_updates: true,
      }),
    });
    const setResult = await setRes.json();

    // 2. Call Telegram getWebhookInfo
    const infoRes = await fetch(`https://api.telegram.org/bot${botToken}/getWebhookInfo`);
    const infoResult = await infoRes.json();

    return NextResponse.json({
      status: setResult.ok ? "success" : "telegram_api_error",
      webhookUrl,
      usedSecretToken: secretToken,
      setWebhook: setResult,
      webhookInfo: infoResult,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "unknown_error";
    return NextResponse.json({ error: "Failed to connect to Telegram API from cloud", detail: msg }, { status: 500 });
  }
}
