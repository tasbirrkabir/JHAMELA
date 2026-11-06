// JHAMELA - Telegram Media Storage Engine (Free Zero-Cost Cloud Vault)
// Stores uploaded images/evidence directly in a private Telegram Storage Channel
// Returns permanent file_id, keeping database storage footprint to ~40 bytes per file.

export interface TelegramUploadResult {
  success: boolean;
  fileId?: string;
  fileSize?: number;
  mimeType?: string;
  error?: string;
}

/**
 * Uploads an image or document to the private Telegram Media Vault channel
 */
export async function uploadMediaToTelegram(
  fileBuffer: Buffer | Uint8Array,
  filename: string,
  contentType: string,
  caption?: string
): Promise<TelegramUploadResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const storageChatId = process.env.TELEGRAM_STORAGE_CHAT_ID || "-1005557631933";

  if (!token) {
    return { success: false, error: "TELEGRAM_BOT_TOKEN is not configured" };
  }

  try {
    const formData = new FormData();
    formData.append("chat_id", storageChatId);
    
    // Create a Blob from the buffer
    const blob = new Blob([fileBuffer as any], { type: contentType });
    formData.append("document", blob, filename);

    if (caption) {
      formData.append("caption", caption);
      formData.append("parse_mode", "HTML");
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (!res.ok || !data.ok) {
      console.error("[Telegram Storage] Upload failed:", data);
      return { success: false, error: data.description || "Failed to upload to Telegram" };
    }

    // Extract file_id from the document response
    const doc = data.result?.document;
    const fileId = doc?.file_id;

    if (!fileId) {
      return { success: false, error: "No file_id returned from Telegram" };
    }

    return {
      success: true,
      fileId,
      fileSize: doc.file_size,
      mimeType: doc.mime_type || contentType,
    };
  } catch (err: any) {
    console.error("[Telegram Storage] Exception during upload:", err);
    return { success: false, error: err.message || "Network error while uploading to Telegram" };
  }
}

/**
 * Resolves a Telegram file_id to a downloadable direct stream/buffer
 */
export async function fetchTelegramFileBuffer(fileId: string): Promise<{ buffer: Buffer; contentType: string } | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;

  try {
    // 1. Get file path from Telegram
    const infoRes = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${fileId}`);
    const infoData = await infoRes.json();

    if (!infoRes.ok || !infoData.ok || !infoData.result?.file_path) {
      console.error("[Telegram Storage] getFile failed:", infoData);
      return null;
    }

    const filePath = infoData.result.file_path;
    const downloadUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;

    // 2. Fetch the raw file content from Telegram CDN
    const fileRes = await fetch(downloadUrl);
    if (!fileRes.ok) return null;

    const arrayBuffer = await fileRes.arrayBuffer();
    const contentType = fileRes.headers.get("content-type") || "image/jpeg";

    return {
      buffer: Buffer.from(arrayBuffer),
      contentType,
    };
  } catch (err) {
    console.error("[Telegram Storage] fetchTelegramFileBuffer failed:", err);
    return null;
  }
}
