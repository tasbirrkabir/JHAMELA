// JHAMELA — Telegram Admin Notification & Moderation Service
// Server-only notification and moderation channel for persisted reports.
// Telegram is ONLY an admin notification/moderation surface.
// Supabase / PostgreSQL remains the sole source of truth.

import { db } from "@/lib/db";

export interface TelegramReportPayload {
  reportId: string;
  serviceName: string;
  locationName: string;
  totalCost?: number | null;
  timeTakenDays?: number | null;
  visitCount?: number | null;
  intermediaryStatus: string;
  hassleRating: number;
  experienceText?: string | null;
  moderationStatus: string;
  isDuplicate?: boolean;
  riskFlags?: string[];
  userLink?: string | null;
}

export interface TelegramSendResult {
  success: boolean;
  messageId?: number;
  reason?: string;
}

export interface TelegramInlineKeyboardButton {
  text: string;
  callback_data?: string;
  url?: string;
}

export interface TelegramInlineKeyboardMarkup {
  inline_keyboard: TelegramInlineKeyboardButton[][];
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => BN_DIGITS[parseInt(d, 10)] ?? d);
}

export function escapeHtml(str: string): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function formatBnCost(cost?: number | null): string {
  if (cost === null || cost === undefined) return "উল্লেখ নেই";
  return `৳${toBnDigits(cost.toLocaleString("en-US"))}`;
}

export function formatBnDuration(days?: number | null): string {
  if (days === null || days === undefined) return "উল্লেখ নেই";
  if (days === 0) return "একই দিন";
  return `${toBnDigits(days)} দিন`;
}

export function formatBnVisits(visits?: number | null): string {
  if (visits === null || visits === undefined) return "উল্লেখ নেই";
  return `${toBnDigits(visits)} বার`;
}

export function formatBnDalal(status: string): string {
  switch (status) {
    case "yes":
      return "হ্যাঁ";
    case "no":
      return "না";
    case "assisted_by_known_person":
      return "পরিচিত ব্যক্তির সহায়তা";
    case "prefer_not_to_say":
      return "বলতে ইচ্ছুক নন";
    default:
      return status || "উল্লেখ নেই";
  }
}

export function formatBnHassle(rating: number): string {
  switch (rating) {
    case 1:
      return "খুব কম (১/৫)";
    case 2:
      return "কম (২/৫)";
    case 3:
      return "মাঝারি (৩/৫)";
    case 4:
      return "বেশি (৪/৫)";
    case 5:
      return "চরম (৫/৫)";
    default:
      return `${toBnDigits(rating)}/৫`;
  }
}

export function formatBnStatus(status: string): string {
  switch (status) {
    case "pending":
      return "⏳ Pending Review";
    case "needs_review":
      return "⚠️ Needs Review";
    case "approved":
      return "✅ Approved";
    case "rejected":
      return "❌ Rejected";
    case "hidden":
      return "🔒 Hidden";
    default:
      return status;
  }
}

export function formatBnExperience(text?: string | null): string {
  if (!text || !text.trim()) return "(কোনো বিবরণ নেই)";
  const trimmed = text.trim();
  const maxLen = 220;
  const safeExcerpt = trimmed.length > maxLen ? `${trimmed.slice(0, maxLen)}...` : trimmed;
  return escapeHtml(safeExcerpt);
}

/**
 * Resolves the canonical base URL for admin panel links without credentials.
 */
export function getAdminBaseUrl(overrideUrl?: string): string {
  if (overrideUrl) return overrideUrl.replace(/\/+$/, "");
  const envUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (envUrl) return envUrl.replace(/\/+$/, "");
  return "https://jhamela-gules.vercel.app";
}

/**
 * Builds the direct admin review URL for a specific report without embedding secrets.
 */
export function buildAdminReportUrl(reportId: string, adminBaseUrl?: string): string {
  const base = getAdminBaseUrl(adminBaseUrl);
  return `${base}/admin?reportId=${encodeURIComponent(reportId)}`;
}

/**
 * Builds Telegram Inline Keyboard markup with 3 buttons:
 * 1. [ ✅ Approve ]
 * 2. [ ❌ Reject ]
 * 3. [ 🔍 Open Admin Panel ]
 */
export function buildTelegramInlineKeyboard(
  reportId: string,
  adminBaseUrl?: string
): TelegramInlineKeyboardMarkup {
  const adminUrl = buildAdminReportUrl(reportId, adminBaseUrl);
  return {
    inline_keyboard: [
      [
        { text: "✅ Approve", callback_data: `app:${reportId}` },
        { text: "❌ Reject", callback_data: `rej:${reportId}` },
      ],
      [
        { text: "🔍 Open Admin Panel", url: adminUrl },
      ],
    ],
  };
}

/**
 * Builds the post-moderation Telegram Inline Keyboard markup
 * (Disables action buttons and retains only the direct Admin review link).
 */
export function buildModeratedInlineKeyboard(
  reportId: string,
  adminBaseUrl?: string
): TelegramInlineKeyboardMarkup {
  const adminUrl = buildAdminReportUrl(reportId, adminBaseUrl);
  return {
    inline_keyboard: [
      [
        { text: "🔍 Open Admin Panel", url: adminUrl },
      ],
    ],
  };
}

/**
 * Builds a clean, sanitized HTML notification message for Telegram.
 * Guarantees zero PII leakage by strictly formatting pre-sanitized report data.
 */
export function buildTelegramMessage(payload: TelegramReportPayload): string {
  const service = escapeHtml(payload.serviceName || "অন্যান্য সেবা");
  const location = escapeHtml(payload.locationName || "বাংলাদেশ");
  const cost = formatBnCost(payload.totalCost);
  const time = formatBnDuration(payload.timeTakenDays);
  const visits = formatBnVisits(payload.visitCount);
  const dalal = formatBnDalal(payload.intermediaryStatus);
  const hassle = formatBnHassle(payload.hassleRating);
  const experience = formatBnExperience(payload.experienceText);
  const status = formatBnStatus(payload.moderationStatus);

  const lines: string[] = [
    "🆕 <b>JHAMELA — New Report</b>",
    "",
    `<b>সেবা:</b>\n${service}`,
    "",
    `<b>অবস্থান:</b>\n${location}`,
    "",
    `<b>খরচ:</b>\n${cost}`,
    "",
    `<b>সময়:</b>\n${time}`,
    "",
    `<b>ভিজিট:</b>\n${visits}`,
    "",
    `<b>দালাল:</b>\n${dalal}`,
    "",
    `<b>ঝামেলা:</b>\n${hassle}`,
    "",
    `<b>অভিজ্ঞতা:</b>\n${experience}`,
    "",
    `<b>Status:</b>\n${status}`,
  ];

  if (payload.isDuplicate || (payload.riskFlags && payload.riskFlags.length > 0)) {
    const alertReasons: string[] = [];
    if (payload.isDuplicate) alertReasons.push("সম্ভাব্য ডুপ্লিকেট");
    if (payload.riskFlags && payload.riskFlags.length > 0) alertReasons.push("ঝুঁকি সিগন্যাল");
    lines.push("", `⚠️ <b>সতর্কতা:</b> ${alertReasons.join(", ")}`);
  }

  return lines.join("\n");
}

/**
 * Updates the Status line in an existing Telegram message text.
 */
export function updateMessageStatusText(originalText: string, newStatus: "approved" | "rejected"): string {
  const statusLabel = formatBnStatus(newStatus);
  if (/<b>Status:<\/b>\s*\n[^\n]+/i.test(originalText)) {
    return originalText.replace(/<b>Status:<\/b>\s*\n[^\n]+/i, `<b>Status:</b>\n${statusLabel}`);
  }
  return `${originalText}\n\n<b>Status:</b>\n${statusLabel}`;
}

export function isTelegramConfigured(): boolean {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  return Boolean(botToken && chatId);
}

/**
 * Sends a best-effort Telegram notification for a persisted report with 3 inline buttons.
 */
export async function sendTelegramReportNotification(
  payload: TelegramReportPayload,
  fetchFn: typeof fetch = fetch,
  adminBaseUrl?: string
): Promise<TelegramSendResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return { success: false, reason: "not_configured" };
  }

  const messageText = buildTelegramMessage(payload);
  const replyMarkup = buildTelegramInlineKeyboard(payload.reportId, adminBaseUrl);
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetchFn(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: replyMarkup,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      console.error(`[Telegram Notification] API returned HTTP ${res.status}`);
      return { success: false, reason: `http_${res.status}` };
    }

    const data = (await res.json()) as { ok: boolean; result?: { message_id?: number } };
    return {
      success: Boolean(data.ok),
      messageId: data.result?.message_id,
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const msg = err instanceof Error ? err.name : "unknown_error";
    console.error(`[Telegram Notification] Failed to send alert: ${msg}`);
    return { success: false, reason: msg };
  }
}

/**
 * Answers a Telegram callback query to dismiss loading state in the client.
 */
export async function answerTelegramCallbackQuery(
  callbackQueryId: string,
  text?: string,
  showAlert = false,
  fetchFn: typeof fetch = fetch
): Promise<boolean> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) return false;

  try {
    const res = await fetchFn(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text,
        show_alert: showAlert,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Edits a Telegram message's text and inline keyboard after a moderation action.
 */
export async function editTelegramMessageText(
  chatId: string | number,
  messageId: number,
  newText: string,
  replyMarkup?: TelegramInlineKeyboardMarkup,
  fetchFn: typeof fetch = fetch
): Promise<boolean> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) return false;

  try {
    const res = await fetchFn(`https://api.telegram.org/bot${botToken}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        text: newText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: replyMarkup,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Processes a moderation callback (app:<id> or rej:<id>) securely:
 * 1. Verifies chat ID authorization.
 * 2. Updates PostgreSQL Report status.
 * 3. Records append-only ModerationEvent audit log.
 * 4. Updates Telegram message & removes action buttons.
 * 5. Answers callback query.
 */
export async function processTelegramModerationAction(params: {
  callbackQueryId: string;
  chatId: string | number;
  messageId?: number;
  originalText?: string;
  data: string;
  fromUser?: { id: number; username?: string; first_name?: string };
  fetchFn?: typeof fetch;
  adminBaseUrl?: string;
}): Promise<{ success: boolean; action?: string; reportId?: string; error?: string }> {
  const { callbackQueryId, chatId, messageId, originalText, data, fromUser, fetchFn = fetch, adminBaseUrl } = params;

  // Authorization check: Only configured admin chat may moderate
  const configuredChatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (!configuredChatId || String(chatId) !== configuredChatId) {
    await answerTelegramCallbackQuery(callbackQueryId, "⛔ অননুমোদিত চ্যাট / Unauthorized", true, fetchFn);
    return { success: false, error: "unauthorized_chat" };
  }

  // Parse action: app:<reportId> or rej:<reportId>
  const match = data.match(/^(app|rej):([a-zA-Z0-9_-]+)$/);
  if (!match) {
    await answerTelegramCallbackQuery(callbackQueryId, "Invalid action format", true, fetchFn);
    return { success: false, error: "invalid_action_format" };
  }

  const [, actionCode, reportId] = match;
  const toStatus: "approved" | "rejected" = actionCode === "app" ? "approved" : "rejected";
  const actionName = actionCode === "app" ? "approve" : "reject";

  // Check report in database
  const report = await db.report.findUnique({ where: { id: reportId } });
  if (!report) {
    await answerTelegramCallbackQuery(callbackQueryId, "⚠️ রিপোর্ট পাওয়া যায়নি / Report not found", true, fetchFn);
    return { success: false, error: "report_not_found" };
  }

  // Idempotency: If already in target status, inform admin and update UI without duplicate audit event
  if (report.moderationStatus === toStatus) {
    await answerTelegramCallbackQuery(callbackQueryId, `ইতিমধ্যে ${toStatus === "approved" ? "Approved" : "Rejected"} করা হয়েছে`, false, fetchFn);
    if (messageId && originalText) {
      const updatedText = updateMessageStatusText(originalText, toStatus);
      const updatedKeyboard = buildModeratedInlineKeyboard(reportId, adminBaseUrl);
      await editTelegramMessageText(chatId, messageId, updatedText, updatedKeyboard, fetchFn);
    }
    return { success: true, action: actionName, reportId };
  }

  const fromStatus = report.moderationStatus;

  // 1. Update Report status in PostgreSQL
  await db.report.update({
    where: { id: reportId },
    data: {
      moderationStatus: toStatus,
      moderatedAt: new Date(),
    },
  });

  // 2. Create append-only ModerationEvent audit entry
  const actorHandle = fromUser?.username ? `@${fromUser.username}` : (fromUser?.first_name || "Admin");
  await db.moderationEvent.create({
    data: {
      reportId: report.id,
      actorId: fromUser?.id ? `tg_${fromUser.id}` : "telegram_admin",
      fromStatus,
      toStatus,
      reasonCode: `telegram_${actionName}`,
      note: `${toStatus === "approved" ? "Approved" : "Rejected"} via Telegram inline button by ${actorHandle}`,
    },
  });

  // 3. Answer Telegram callback toast
  const toastMessage = toStatus === "approved" ? "✅ রিপোর্ট অনুমোদিত হয়েছে (Approved)" : "❌ রিপোর্ট প্রত্যাখ্যাত হয়েছে (Rejected)";
  await answerTelegramCallbackQuery(callbackQueryId, toastMessage, false, fetchFn);

  // 4. Update Telegram message and disable action buttons
  if (messageId && originalText) {
    const updatedText = updateMessageStatusText(originalText, toStatus);
    const updatedKeyboard = buildModeratedInlineKeyboard(reportId, adminBaseUrl);
    await editTelegramMessageText(chatId, messageId, updatedText, updatedKeyboard, fetchFn);
  }

  return { success: true, action: actionName, reportId };
}

/**
 * Sends a generic HTML message / alert to the Admin Telegram channel
 */
export async function sendTelegramAlert(
  message: string,
  fetchFn: typeof fetch = fetch
): Promise<TelegramSendResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return { success: false, reason: "not_configured" };
  }

  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
  try {
    const res = await fetchFn(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      return { success: false, reason: `http_${res.status}` };
    }

    const data = (await res.json()) as { ok: boolean; result?: { message_id?: number } };
    return {
      success: Boolean(data.ok),
      messageId: data.result?.message_id,
    };
  } catch (err) {
    return { success: false, reason: "exception" };
  }
}
