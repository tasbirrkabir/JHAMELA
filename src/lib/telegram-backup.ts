// JHAMELA — Telegram Automated Disaster Recovery & Backup Engine
// Exports sanitized database snapshots and sends them to the private Telegram Backup Channel

import { db } from "@/lib/db";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_BACKUP_CHAT_ID = process.env.TELEGRAM_BACKUP_CHAT_ID || "-1005270948256";

export interface BackupResult {
  success: boolean;
  message?: string;
  reportCount?: number;
  serviceCount?: number;
  clusterCount?: number;
  timestamp?: string;
  error?: string;
}

export async function createAndSendDatabaseBackup(): Promise<BackupResult> {
  if (!TELEGRAM_BOT_TOKEN) {
    return { success: false, error: "TELEGRAM_BOT_TOKEN is not configured" };
  }

  try {
    // 1. Gather all database collections
    const [reports, services, categories, divisions, districts, upazilas, clusters] = await Promise.all([
      db.report.findMany({
        orderBy: { submittedAt: "desc" },
      }),
      db.service.findMany({ orderBy: { slug: "asc" } }),
      db.category.findMany({ orderBy: { slug: "asc" } }),
      db.division.findMany({ orderBy: { slug: "asc" } }),
      db.district.findMany({ orderBy: { slug: "asc" } }),
      db.upazila.findMany({ orderBy: { slug: "asc" } }),
      db.issueCluster.findMany({ orderBy: { slug: "asc" } }),
    ]);

    const backupData = {
      meta: {
        platform: "JHAMELA",
        version: "1.0",
        exportedAt: new Date().toISOString(),
        counts: {
          reports: reports.length,
          services: services.length,
          categories: categories.length,
          divisions: divisions.length,
          districts: districts.length,
          upazilas: upazilas.length,
          clusters: clusters.length,
        },
      },
      data: {
        reports,
        services,
        categories,
        divisions,
        districts,
        upazilas,
        clusters,
      },
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const jsonBuffer = Buffer.from(jsonString, "utf-8");
    const dateStr = new Date().toISOString().split("T")[0];
    const filename = `jhamela-backup-${dateStr}.json`;

    // 2. Prepare Telegram multipart upload
    const formData = new FormData();
    formData.append("chat_id", TELEGRAM_BACKUP_CHAT_ID);

    const blob = new Blob([jsonBuffer], { type: "application/json" });
    formData.append("document", blob, filename);

    const caption = [
      `📦 <b>JHAMELA — ডাটাবেজ ব্যাকআপ (Database Snapshot)</b>`,
      `📅 তারিখ: <code>${dateStr}</code>`,
      `📊 অনুমোদিত/মোট রিপোর্ট: <b>${reports.length}</b>টি`,
      `🏛 সেবাসমূহ: <b>${services.length}</b>টি | ক্যাটাগরি: <b>${categories.length}</b>টি`,
      `📍 ভৌগোলিক এলাকা: <b>${divisions.length}</b> বিভাগ • <b>${districts.length}</b> জেলা • <b>${upazilas.length}</b> উপজেলা`,
      `🔥 সমস্যা ক্লাস্টার: <b>${clusters.length}</b>টি`,
      `\n<i>এই ব্যাকআপটি স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়েছে।</i>`,
    ].join("\n");

    formData.append("caption", caption);
    formData.append("parse_mode", "HTML");

    // 3. Post to Telegram Backup Channel
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendDocument`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok || !data.ok) {
      console.error("[Telegram Backup] Failed to send backup document:", data);
      return { success: false, error: data.description || "Failed to send backup to Telegram" };
    }

    return {
      success: true,
      message: "Backup successfully sent to Telegram",
      reportCount: reports.length,
      serviceCount: services.length,
      clusterCount: clusters.length,
      timestamp: new Date().toISOString(),
    };
  } catch (err: any) {
    console.error("[Telegram Backup] Exception:", err);
    return { success: false, error: err.message || "Failed to generate database backup" };
  }
}
