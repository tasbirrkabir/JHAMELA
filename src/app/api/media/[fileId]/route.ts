import { NextRequest, NextResponse } from "next/server";
import { getFileFromR2 } from "@/lib/r2-storage";
import { fetchTelegramFileBuffer } from "@/lib/telegram-storage";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await params;

  if (!fileId) {
    return new NextResponse("Invalid file ID", { status: 400 });
  }

  const decodedId = decodeURIComponent(fileId);

  // 1. Check Cloudflare R2
  const r2File = await getFileFromR2(decodedId);
  if (r2File) {
    return new NextResponse(new Uint8Array(r2File.buffer), {
      headers: {
        "Content-Type": r2File.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  // 2. Check Telegram Media Storage fallback
  const telegramData = await fetchTelegramFileBuffer(decodedId);
  if (telegramData) {
    return new NextResponse(new Uint8Array(telegramData.buffer), {
      headers: {
        "Content-Type": telegramData.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  return new NextResponse("File not found or expired", { status: 404 });
}
