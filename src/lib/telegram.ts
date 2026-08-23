// JHAMELA — Telegram Admin Notification Service
// Server-only notification channel for persisted reports.
// Telegram is ONLY an admin notification channel (not a database or source of truth).
// Supabase / PostgreSQL remains the sole source of truth.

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
 * Builds a clean, sanitized HTML notification message for Telegram.
 * Guarantees zero PII leakage by strictly formatting pre-sanitized report data.
 */
export function buildTelegramMessage(payload: TelegramReportPayload, adminBaseUrl?: string): string {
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

  const baseUrl = adminBaseUrl || process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "https://jhamela-git-main-tasbir-kabir-s-projects.vercel.app";
  const safeAdminLink = `${baseUrl.replace(/\/+$/, "")}/?view=admin&reportId=${encodeURIComponent(payload.reportId)}`;
  lines.push("", `<a href="${safeAdminLink}">রিভিউ করুন →</a>`);

  return lines.join("\n");
}

export function isTelegramConfigured(): boolean {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  return Boolean(botToken && chatId);
}

/**
 * Sends a best-effort Telegram notification for a persisted report.
 * A failure from Telegram will NEVER throw or disrupt user report submissions.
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

  const messageText = buildTelegramMessage(payload, adminBaseUrl);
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
