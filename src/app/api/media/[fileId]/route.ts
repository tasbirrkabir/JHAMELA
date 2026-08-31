import { NextRequest, NextResponse } from "next/server";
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

  const fileData = await fetchTelegramFileBuffer(fileId);

  if (!fileData) {
    return new NextResponse("File not found or expired", { status: 404 });
  }

  return new NextResponse(new Uint8Array(fileData.buffer), {
    headers: {
      "Content-Type": fileData.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
