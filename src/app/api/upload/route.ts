import { NextRequest, NextResponse } from "next/server";
import { uploadToR2, getR2Client } from "@/lib/r2-storage";
import { uploadMediaToTelegram } from "@/lib/telegram-storage";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "ফাইল পাওয়া যায়নি (No file provided)" }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "ফাইলের আকার ৫ MB এর কম হতে হবে" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "শুধুমাত্র ছবি (JPG, PNG, WebP) অথবা PDF সমর্থনযোগ্য" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const sanitizedName = (file.name || "evidence.jpg").replace(/[^a-zA-Z0-9.-]/g, "_");

    // 1. Try Cloudflare R2 (Primary S3 Storage)
    if (getR2Client()) {
      const r2Result = await uploadToR2(buffer, sanitizedName, file.type, "evidence");
      if (r2Result.success && r2Result.key) {
        // Also fire Telegram notification asynchronously if configured
        const caption = `📎 <b>নতুন নাগরিক প্রমাণপত্র (R2 Upload)</b>\n📁 <code>${sanitizedName}</code> (${Math.round(file.size / 1024)} KB)`;
        uploadMediaToTelegram(buffer, sanitizedName, file.type, caption).catch(() => {});

        return NextResponse.json({
          success: true,
          fileId: r2Result.key,
          previewUrl: `/api/media/${encodeURIComponent(r2Result.key)}`,
          fileSize: r2Result.size,
          mimeType: r2Result.mimeType,
          storage: "r2",
        });
      }
    }

    // 2. Fallback to Telegram Media Storage
    const caption = `📎 <b>নতুন নাগরিক প্রমাণপত্র (Evidence Upload)</b>\n📁 <code>${sanitizedName}</code> (${Math.round(file.size / 1024)} KB)`;
    const result = await uploadMediaToTelegram(buffer, sanitizedName, file.type, caption);

    if (!result.success || !result.fileId) {
      return NextResponse.json({ error: result.error || "স্টোরেজে আপলোড ব্যর্থ হয়েছে" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      fileId: result.fileId,
      previewUrl: `/api/media/${result.fileId}`,
      fileSize: result.fileSize,
      mimeType: result.mimeType,
      storage: "telegram",
    });
  } catch (err: any) {
    console.error("[Upload API] Error:", err);
    return NextResponse.json({ error: "সার্ভারে ফাইল প্রক্রিয়াকরণে সমস্যা হয়েছে" }, { status: 500 });
  }
}
