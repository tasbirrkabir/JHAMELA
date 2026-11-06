// JHAMELA - automated tests for Telegram Admin Notification & Moderation Service
// Run with: bun test

import { test, expect, describe, beforeEach, afterEach } from "bun:test";
import {
  toBnDigits,
  formatBnCost,
  formatBnDuration,
  formatBnVisits,
  formatBnDalal,
  formatBnHassle,
  formatBnStatus,
  formatBnExperience,
  buildTelegramMessage,
  buildTelegramInlineKeyboard,
  buildModeratedInlineKeyboard,
  updateMessageStatusText,
  buildAdminReportUrl,
  isTelegramConfigured,
  sendTelegramReportNotification,
  answerTelegramCallbackQuery,
  editTelegramMessageText,
  processTelegramModerationAction,
  type TelegramReportPayload,
} from "../telegram";
import { db } from "../db";

describe("telegram - Bengali formatting helpers", () => {
  test("converts numbers to Bengali digits", () => {
    expect(toBnDigits("1234567890")).toBe("১২৩৪৫৬৭৮৯০");
    expect(toBnDigits(2026)).toBe("২০২৬");
  });

  test("formats BDT currency correctly", () => {
    expect(formatBnCost(null)).toBe("উল্লেখ নেই");
    expect(formatBnCost(undefined)).toBe("উল্লেখ নেই");
    expect(formatBnCost(5000)).toBe("৳৫,০০০");
    expect(formatBnCost(0)).toBe("৳০");
  });

  test("formats duration in Bengali", () => {
    expect(formatBnDuration(null)).toBe("উল্লেখ নেই");
    expect(formatBnDuration(0)).toBe("একই দিন");
    expect(formatBnDuration(15)).toBe("১৫ দিন");
  });

  test("formats visit count in Bengali", () => {
    expect(formatBnVisits(null)).toBe("উল্লেখ নেই");
    expect(formatBnVisits(2)).toBe("২ বার");
  });

  test("formats Dalal (intermediary) status accurately in Bengali", () => {
    expect(formatBnDalal("yes")).toBe("হ্যাঁ");
    expect(formatBnDalal("no")).toBe("না");
    expect(formatBnDalal("assisted_by_known_person")).toBe("পরিচিত ব্যক্তির সহায়তা");
    expect(formatBnDalal("prefer_not_to_say")).toBe("বলতে ইচ্ছুক নন");
  });

  test("formats hassle rating accurately", () => {
    expect(formatBnHassle(1)).toBe("খুব কম (১/৫)");
    expect(formatBnHassle(3)).toBe("মাঝারি (৩/৫)");
    expect(formatBnHassle(5)).toBe("চরম (৫/৫)");
  });

  test("formats moderation status accurately", () => {
    expect(formatBnStatus("pending")).toBe("⏳ Pending Review");
    expect(formatBnStatus("needs_review")).toBe("⚠️ Needs Review");
    expect(formatBnStatus("approved")).toBe("✅ Approved");
    expect(formatBnStatus("rejected")).toBe("❌ Rejected");
    expect(formatBnStatus("hidden")).toBe("🔒 Hidden");
  });

  test("formats experience excerpt safely and truncates long text", () => {
    expect(formatBnExperience(null)).toBe("(কোনো বিবরণ নেই)");
    expect(formatBnExperience("")).toBe("(কোনো বিবরণ নেই)");
    expect(formatBnExperience("সবকিছু ঠিকঠাক ছিল।")).toBe("সবকিছু ঠিকঠাক ছিল।");

    const longText = "ক".repeat(300);
    const excerpt = formatBnExperience(longText);
    expect(excerpt.length).toBeLessThanOrEqual(223); // 220 + "..."
    expect(excerpt.endsWith("...")).toBe(true);
  });
});

describe("telegram - inline keyboard & admin routing", () => {
  test("builds protected admin report URL without secrets", () => {
    const url = buildAdminReportUrl("rep_12345", "https://jhamela-gules.vercel.app");
    expect(url).toBe("https://jhamela-gules.vercel.app/admin?reportId=rep_12345");
    expect(url).not.toContain("code=");
    expect(url).not.toContain("secret=");
  });

  test("builds 3 inline keyboard buttons (Approve, Reject, Open Admin Panel)", () => {
    const markup = buildTelegramInlineKeyboard("rep_test_id", "https://jhamela-gules.vercel.app");

    expect(markup.inline_keyboard).toHaveLength(2);
    // Row 1: Action buttons
    expect(markup.inline_keyboard[0]).toEqual([
      { text: "✅ Approve", callback_data: "app:rep_test_id" },
      { text: "❌ Reject", callback_data: "rej:rep_test_id" },
    ]);
    // Row 2: Protected Admin Panel link
    expect(markup.inline_keyboard[1]).toEqual([
      { text: "🔍 Open Admin Panel", url: "https://jhamela-gules.vercel.app/admin?reportId=rep_test_id" },
    ]);
  });

  test("builds post-moderation keyboard retaining only Open Admin Panel", () => {
    const markup = buildModeratedInlineKeyboard("rep_test_id", "https://jhamela-gules.vercel.app");
    expect(markup.inline_keyboard).toHaveLength(1);
    expect(markup.inline_keyboard[0]).toEqual([
      { text: "🔍 Open Admin Panel", url: "https://jhamela-gules.vercel.app/admin?reportId=rep_test_id" },
    ]);
  });

  test("updates status text in existing Telegram message accurately", () => {
    const original = "🆕 <b>JHAMELA - New Report</b>\n\n<b>সেবা:</b>\nপাসপোর্ট\n\n<b>Status:</b>\n⏳ Pending Review";
    const approved = updateMessageStatusText(original, "approved");
    expect(approved).toContain("<b>Status:</b>\n✅ Approved");
    expect(approved).not.toContain("Pending Review");

    const rejected = updateMessageStatusText(original, "rejected");
    expect(rejected).toContain("<b>Status:</b>\n❌ Rejected");
    expect(rejected).not.toContain("Pending Review");
  });
});

describe("telegram - message builder & PII sanitization", () => {
  test("builds complete HTML message for canonical report", () => {
    const payload: TelegramReportPayload = {
      reportId: "rep_12345",
      serviceName: "পাসপোর্ট নবায়ন",
      locationName: "ঢাকা → ঢাকা → সাভার",
      totalCost: 4000,
      timeTakenDays: 15,
      visitCount: 2,
      intermediaryStatus: "yes",
      hassleRating: 3,
      experienceText: "দালাল ছাড়া কাজ হয়নি [PHONE_REDACTED]",
      moderationStatus: "pending",
      isDuplicate: false,
      riskFlags: [],
    };

    const msg = buildTelegramMessage(payload);

    expect(msg).toContain("🆕 <b>JHAMELA - New Report</b>");
    expect(msg).toContain("<b>সেবা:</b>\nপাসপোর্ট নবায়ন");
    expect(msg).toContain("<b>অবস্থান:</b>\nঢাকা → ঢাকা → সাভার");
    expect(msg).toContain("<b>খরচ:</b>\n৳৪,০০০");
    expect(msg).toContain("<b>সময়:</b>\n১৫ দিন");
    expect(msg).toContain("<b>ভিজিট:</b>\n২ বার");
    expect(msg).toContain("<b>দালাল:</b>\nহ্যাঁ");
    expect(msg).toContain("<b>ঝামেলা:</b>\nমাঝারি (৩/৫)");
    expect(msg).toContain("<b>অভিজ্ঞতা:</b>\nদালাল ছাড়া কাজ হয়নি [PHONE_REDACTED]");
    expect(msg).toContain("<b>Status:</b>\n⏳ Pending Review");
    // Ensure no secrets or IP hashes are in message
    expect(msg).not.toContain("IP_HASH");
    expect(msg).not.toContain("ADMIN_CODE");
  });

  test("properly escapes HTML special characters in user inputs", () => {
    const payload: TelegramReportPayload = {
      reportId: "rep_html_test",
      serviceName: "<script>alert('xss')</script> & Test",
      locationName: "ঢাকা < সাভার",
      totalCost: 1000,
      timeTakenDays: 1,
      visitCount: 1,
      intermediaryStatus: "no",
      hassleRating: 1,
      experienceText: "অভিজ্ঞতা <b>বোল্ড</b> & স্পেশাল",
      moderationStatus: "pending",
    };

    const msg = buildTelegramMessage(payload);
    expect(msg).not.toContain("<script>");
    expect(msg).toContain("&lt;script&gt;alert('xss')&lt;/script&gt; &amp; Test");
    expect(msg).toContain("ঢাকা &lt; সাভার");
    expect(msg).toContain("অভিজ্ঞতা &lt;b&gt;বোল্ড&lt;/b&gt; &amp; স্পেশাল");
  });

  test("includes alert warning banner when report has risk flags or duplicate signal", () => {
    const payload: TelegramReportPayload = {
      reportId: "rep_flagged",
      serviceName: "জাতীয় পরিচয়পত্র সংশোধন",
      locationName: "চট্টগ্রাম → চট্টগ্রাম → কোতোয়ালী",
      totalCost: 500,
      timeTakenDays: 3,
      visitCount: 1,
      intermediaryStatus: "no",
      hassleRating: 2,
      experienceText: "সাধারণ অভিজ্ঞতা",
      moderationStatus: "needs_review",
      isDuplicate: true,
      riskFlags: ["PII_DETECTED", "COST_OUTLIER"],
    };

    const msg = buildTelegramMessage(payload);
    expect(msg).toContain("⚠️ <b>সতর্কতা:</b> সম্ভাব্য ডুপ্লিকেট, ঝুঁকি সিগন্যাল");
    expect(msg).toContain("<b>Status:</b>\n⚠️ Needs Review");
  });
});

describe("telegram - delivery & failure resilience", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_ADMIN_CHAT_ID;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test("returns not_configured gracefully when environment variables are missing", async () => {
    expect(isTelegramConfigured()).toBe(false);

    const payload: TelegramReportPayload = {
      reportId: "rep_test_unconf",
      serviceName: "পাসপোর্ট",
      locationName: "ঢাকা",
      intermediaryStatus: "no",
      hassleRating: 1,
      moderationStatus: "pending",
    };

    const res = await sendTelegramReportNotification(payload);
    expect(res.success).toBe(false);
    expect(res.reason).toBe("not_configured");
  });

  test("successfully delivers message with inline buttons when Telegram returns 200", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "dummy_test_token";
    process.env.TELEGRAM_ADMIN_CHAT_ID = "-100123456789";

    expect(isTelegramConfigured()).toBe(true);

    const mockFetch = (async (url: string, init?: RequestInit) => {
      expect(url).toContain("https://api.telegram.org/botdummy_test_token/sendMessage");
      const body = JSON.parse(init?.body as string);
      expect(body.chat_id).toBe("-100123456789");
      expect(body.parse_mode).toBe("HTML");
      expect(body.reply_markup.inline_keyboard).toHaveLength(2);
      expect(body.reply_markup.inline_keyboard[0][0].text).toBe("✅ Approve");
      return new Response(JSON.stringify({ ok: true, result: { message_id: 9988 } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as unknown as typeof fetch;

    const payload: TelegramReportPayload = {
      reportId: "rep_test_ok",
      serviceName: "পাসপোর্ট",
      locationName: "ঢাকা",
      intermediaryStatus: "no",
      hassleRating: 1,
      moderationStatus: "pending",
    };

    const res = await sendTelegramReportNotification(payload, mockFetch);
    expect(res.success).toBe(true);
    expect(res.messageId).toBe(9988);
  });

  test("safely absorbs Telegram API HTTP errors (e.g. 400 Bad Request, 500 Server Error)", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "dummy_token";
    process.env.TELEGRAM_ADMIN_CHAT_ID = "-100123456789";

    const mockFetch = (async () => {
      return new Response(JSON.stringify({ ok: false, error_code: 400, description: "Bad Request: chat not found" }), {
        status: 400,
      });
    }) as unknown as typeof fetch;

    const payload: TelegramReportPayload = {
      reportId: "rep_test_err",
      serviceName: "পাসপোর্ট",
      locationName: "ঢাকা",
      intermediaryStatus: "no",
      hassleRating: 1,
      moderationStatus: "pending",
    };

    const res = await sendTelegramReportNotification(payload, mockFetch);
    expect(res.success).toBe(false);
    expect(res.reason).toBe("http_400");
  });

  test("safely absorbs network / fetch exception without throwing", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "dummy_token";
    process.env.TELEGRAM_ADMIN_CHAT_ID = "-100123456789";

    const mockFetch = (async () => {
      throw new Error("Network connection reset");
    }) as unknown as typeof fetch;

    const payload: TelegramReportPayload = {
      reportId: "rep_test_net_err",
      serviceName: "পাসপোর্ট",
      locationName: "ঢাকা",
      intermediaryStatus: "no",
      hassleRating: 1,
      moderationStatus: "pending",
    };

    const res = await sendTelegramReportNotification(payload, mockFetch);
    expect(res.success).toBe(false);
    expect(res.reason).toBe("Error");
  });
});

describe("telegram - callback moderation execution & security", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = "test_bot_token";
    process.env.TELEGRAM_ADMIN_CHAT_ID = "-1004420361224";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  test("rejects moderation actions from unauthorized chat IDs", async () => {
    let answeredAlert = false;
    const mockFetch = (async (url: string, init?: RequestInit) => {
      if (url.includes("answerCallbackQuery")) {
        const b = JSON.parse(init?.body as string);
        if (b.show_alert) answeredAlert = true;
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;

    const res = await processTelegramModerationAction({
      callbackQueryId: "cb_unauth",
      chatId: "-100999999999", // Unauthorized chat ID
      data: "app:rep_test_123",
      fetchFn: mockFetch,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("unauthorized_chat");
    expect(answeredAlert).toBe(true);
  });

  test("rejects invalid callback data format", async () => {
    const mockFetch = (async () => new Response(JSON.stringify({ ok: true }), { status: 200 })) as unknown as typeof fetch;

    const res = await processTelegramModerationAction({
      callbackQueryId: "cb_invalid",
      chatId: "-1004420361224",
      data: "delete_everything",
      fetchFn: mockFetch,
    });

    expect(res.success).toBe(false);
    expect(res.error).toBe("invalid_action_format");
  });

  test("answers callback helper gracefully", async () => {
    const mockFetch = (async (url: string, init?: RequestInit) => {
      expect(url).toContain("answerCallbackQuery");
      const b = JSON.parse(init?.body as string);
      expect(b.callback_query_id).toBe("cb_test");
      expect(b.text).toBe("Test Alert");
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;

    const res = await answerTelegramCallbackQuery("cb_test", "Test Alert", false, mockFetch);
    expect(res).toBe(true);
  });

  test("edits message text and keyboard helper gracefully", async () => {
    const mockFetch = (async (url: string, init?: RequestInit) => {
      expect(url).toContain("editMessageText");
      const b = JSON.parse(init?.body as string);
      expect(b.chat_id).toBe("-1004420361224");
      expect(b.message_id).toBe(123);
      expect(b.text).toContain("Status: ✅ Approved");
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;

    const res = await editTelegramMessageText(
      "-1004420361224",
      123,
      "New Text with Status: ✅ Approved",
      buildModeratedInlineKeyboard("rep_test_id"),
      mockFetch
    );
    expect(res).toBe(true);
  });
});
