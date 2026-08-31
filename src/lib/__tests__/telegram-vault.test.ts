import { describe, it, expect } from "bun:test";
import { uploadMediaToTelegram, fetchTelegramFileBuffer } from "@/lib/telegram-storage";
import { createAndSendDatabaseBackup } from "@/lib/telegram-backup";

describe("Telegram Media Storage & Backup Vault", () => {
  it("uploadMediaToTelegram handles missing token gracefully", async () => {
    const orig = process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_BOT_TOKEN;
    const res = await uploadMediaToTelegram(Buffer.from("test"), "test.jpg", "image/jpeg");
    expect(res.success).toBe(false);
    expect(res.error).toBeDefined();
    process.env.TELEGRAM_BOT_TOKEN = orig;
  });

  it("fetchTelegramFileBuffer handles missing token gracefully", async () => {
    const orig = process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_BOT_TOKEN;
    const res = await fetchTelegramFileBuffer("fake-id");
    expect(res).toBeNull();
    process.env.TELEGRAM_BOT_TOKEN = orig;
  });

  it("createAndSendDatabaseBackup handles missing token gracefully", async () => {
    const orig = process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_BOT_TOKEN;
    const res = await createAndSendDatabaseBackup();
    expect(res.success).toBe(false);
    expect(res.error).toBeDefined();
    process.env.TELEGRAM_BOT_TOKEN = orig;
  });
});
