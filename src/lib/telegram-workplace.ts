// JHAMELA - Telegram Moderation for Workplace Experiences
// Dedicated notification and inline review channel for workplace reports.

import { db } from "@/lib/db";
import { escapeHtml, toBnDigits } from "@/lib/telegram";

export interface WorkplaceReportForTelegram {
  id: string;
  companyNameBn: string;
  companyNameEn: string;
  companySlug: string;
  employmentStatus: string;
  department: string;
  tenureRange: string;
  primaryReason: string;
  salaryDelayed: boolean;
  salaryDelayDays?: number | null;
  forcedUnpaidOvertime: boolean;
  bondOrCheckRequired: boolean;
  releaseLetterDisputed: boolean;
  verbalAbuseOrHarassment: boolean;
  whatHappened: string;
  wishIKnew?: string | null;
}

export function formatDepartmentBn(dept: string): string {
  const map: Record<string, string> = {
    engineering: "ইঞ্জিনিয়ারিং / টেক",
    design: "ডিজাইন / ক্রিয়েটিভ",
    marketing: "মার্কেটিং / কনটেন্ট",
    sales: "সেলস / বিজনেস ডেভেলপমেন্ট",
    operations: "অপারেশনস / লজিস্টিকস",
    support: "কাস্টমার সাপোর্ট / অ্যাডমিন",
    finance_hr: "ফাইন্যান্স / এইচআর",
    other: "অন্যান্য",
  };
  return map[dept] || dept;
}

export function formatDepartmentEn(dept: string): string {
  const map: Record<string, string> = {
    engineering: "Engineering / Tech",
    design: "Design / Creative",
    marketing: "Marketing / Content",
    sales: "Sales / Business Dev",
    operations: "Operations / Logistics",
    support: "Customer Support / Admin",
    finance_hr: "Finance / HR",
    other: "Other",
  };
  return map[dept] || dept;
}

export function formatReasonBn(reason: string): string {
  const map: Record<string, string> = {
    salary_delay: "বেতন বিলম্ব / বকেয়া",
    toxic_leadership: "টক্সিক ম্যানেজমেন্ট / দুর্ব্যবহার",
    excessive_workload: "অতিরিক্ত কাজের চাপ / ওভারটাইম",
    bond_trap: "অযৌক্তিক বন্ড / চেক আটকে রাখা",
    stagnation: "ক্যারিয়ার স্থবিরতা / পদোন্নতিহীন",
    relocation: "স্থান পরিবর্তন / ব্যক্তিগত",
    other: "অন্যান্য",
  };
  return map[reason] || reason;
}

export function formatReasonEn(reason: string): string {
  const map: Record<string, string> = {
    salary_delay: "Salary Delay / Unpaid Wages",
    toxic_leadership: "Toxic Management / Verbal Abuse",
    excessive_workload: "Excessive Workload / Unpaid Overtime",
    bond_trap: "Unreasonable Bond / Blank Cheque Trap",
    stagnation: "Stagnation / No Promotion",
    relocation: "Relocation / Personal Reasons",
    other: "Other",
  };
  return map[reason] || reason;
}

export function formatTenureBn(tenure: string): string {
  const map: Record<string, string> = {
    under_3m: "৩ মাসের কম",
    "3_to_6m": "৩ - ৬ মাস",
    "6_to_12m": "৬ - ১২ মাস",
    "1_to_2y": "১ - ২ বছর",
    over_2y: "২ বছরের বেশি",
  };
  return map[tenure] || tenure;
}

export function formatTenureEn(tenure: string): string {
  const map: Record<string, string> = {
    under_3m: "Under 3 months",
    "3_to_6m": "3 - 6 months",
    "6_to_12m": "6 - 12 months",
    "1_to_2y": "1 - 2 years",
    over_2y: "Over 2 years",
  };
  return map[tenure] || tenure;
}

/**
 * Builds HTML alert message for a new Workplace Experience report.
 */
export function buildWorkplaceTelegramMessage(
  payload: WorkplaceReportForTelegram,
  baseUrl = "https://jhamela.site"
): string {
  const company = `${escapeHtml(payload.companyNameBn)} (${escapeHtml(payload.companyNameEn)})`;
  const status = payload.employmentStatus === "former" ? "প্রাক্তন কর্মী" : "বর্তমান কর্মী";
  const dept = formatDepartmentBn(payload.department);
  const tenure = formatTenureBn(payload.tenureRange);
  const reason = formatReasonBn(payload.primaryReason);

  const delayStr = payload.salaryDelayed
    ? `⚠️ হ্যাঁ (বিলম্ব: ${toBnDigits(payload.salaryDelayDays || 15)}+ দিন)`
    : "না (সময়মতো পরিশোধ)";
  const bondStr = payload.bondOrCheckRequired ? "🚨 হ্যাঁ (বন্ড/চেক নেওয়া হয়েছিল)" : "না";
  const overtimeStr = payload.forcedUnpaidOvertime ? "⚠️ হ্যাঁ (বিনা পারিশ্রমিকে)" : "না";
  const releaseStr = payload.releaseLetterDisputed ? "⚠️ হ্যাঁ (রিলেস লেটার নিয়ে ঝামেলা)" : "না";

  const excerpt = escapeHtml(
    payload.whatHappened.length > 250
      ? payload.whatHappened.slice(0, 250) + "..."
      : payload.whatHappened
  );

  return [
    `🏢 <b>নতুন কর্মক্ষেত্র অভিজ্ঞতা (Workplace Report)</b>`,
    `<b>কোম্পানি:</b> ${company}`,
    `<b>কর্মী:</b> ${status} | ${dept} (${tenure})`,
    `<b>মূল কারণ:</b> ${reason}`,
    ``,
    `<b>রেড-ফ্ল্যাগ যাচাই:</b>`,
    `• বেতন বিলম্ব: ${delayStr}`,
    `• বন্ড/চেক বাধ্যবাধকতা: ${bondStr}`,
    `• অবৈতনিক ওভারটাইম: ${overtimeStr}`,
    `• সেকশন ৩১ রিলিজ লেটার বিতর্ক: ${releaseStr}`,
    ``,
    `<b>অভিজ্ঞতার বিবরণ:</b>`,
    `<i>"${excerpt}"</i>`,
    payload.wishIKnew ? `\n<b>পরামর্শ:</b> <i>"${escapeHtml(payload.wishIKnew)}"</i>` : "",
    ``,
    `🆔 <code>${payload.id}</code> | ⏳ <b>স্ট্যাটাস:</b> পেন্ডিং (Needs Review)`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Dispatches Telegram alert with inline moderation keyboard
 */
export async function sendWorkplaceTelegramAlert(
  payload: WorkplaceReportForTelegram,
  fetchFn: typeof fetch = fetch
): Promise<{ success: boolean; messageId?: number; reason?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return { success: false, reason: "not_configured" };
  }

  const text = buildWorkplaceTelegramMessage(payload);
  const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;

  const inlineKeyboard = [
    [
      { text: "✅ অনুমোদন (Approve)", callback_data: `wp_app_${payload.id}` },
      { text: "❌ বাতিল (Reject)", callback_data: `wp_rej_${payload.id}` },
    ],
    [
      {
        text: "🏢 কোম্পানি প্রোফাইল দেখুন",
        url: `https://jhamela.site/workplace/company/${payload.companySlug}`,
      },
    ],
  ];

  try {
    const res = await fetchFn(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        reply_markup: { inline_keyboard: inlineKeyboard },
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      console.error("[Telegram Workplace] Send failed:", data);
      return { success: false, reason: data?.description || "telegram_error" };
    }

    return { success: true, messageId: data.result?.message_id };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "network_error";
    console.error("[Telegram Workplace] Exception:", msg);
    return { success: false, reason: msg };
  }
}

/**
 * Handles inline callback query for workplace reports (wp_app_ or wp_rej_)
 */
export async function processWorkplaceCallback(params: {
  callbackQueryId: string;
  chatId: number | string;
  messageId?: number;
  originalText?: string;
  data: string;
  fromUser?: { id?: number; username?: string; first_name?: string };
  fetchFn?: typeof fetch;
}): Promise<{ success: boolean; action?: string; reportId?: string }> {
  const { callbackQueryId, chatId, messageId, originalText, data, fromUser } = params;
  const fetchFn = params.fetchFn || fetch;

  const isApprove = data.startsWith("wp_app_");
  const isReject = data.startsWith("wp_rej_");

  if (!isApprove && !isReject) {
    return { success: false };
  }

  const reportId = data.replace(/^(wp_app_|wp_rej_)/, "");
  const toStatus = isApprove ? "approved" : "rejected";

  // Update report in database
  const report = await db.workplaceReport.findUnique({ where: { id: reportId } });
  if (!report) {
    return { success: false };
  }

  await db.workplaceReport.update({
    where: { id: reportId },
    data: {
      moderationStatus: toStatus,
      moderatedAt: new Date(),
    },
  });

  // Answer Telegram toast
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (botToken) {
    const toast =
      toStatus === "approved"
        ? "✅ কর্মক্ষেত্র রিপোর্ট অনুমোদিত হয়েছে (Approved)"
        : "❌ কর্মক্ষেত্র রিপোর্ট প্রত্যাখ্যাত হয়েছে (Rejected)";

    await fetchFn(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: callbackQueryId, text: toast }),
    }).catch(() => {});

    // Update message text to show decision
    if (messageId && originalText) {
      const updatedText = originalText.replace(
        /স্ট্যাটাস:.*$/m,
        `স্ট্যাটাস: ${toStatus === "approved" ? "✅ অনুমোদিত (Approved)" : "❌ বাতিল (Rejected)"}`
      );

      await fetchFn(`https://api.telegram.org/bot${botToken}/editMessageText`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          text: updatedText,
        }),
      }).catch(() => {});
    }
  }

  return { success: true, action: toStatus, reportId };
}
