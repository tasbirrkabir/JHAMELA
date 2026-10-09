import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const adminCode = process.env.ADMIN_CODE;
  const authHeader = req.headers.get("authorization");

  let body: any = {};
  try {
    body = await req.json();
  } catch {}

  if (adminCode && authHeader !== `Bearer ${adminCode}` && body.adminCode !== adminCode) {
    return errorResponse("UNAUTHORIZED", "Unauthorized", undefined, 401);
  }

  const action = body.action; // "approve" | "reject"
  if (!action || !["approve", "reject"].includes(action)) {
    return errorResponse("BAD_REQUEST", "Action must be approve or reject");
  }

  const updated = await db.reportUpdate.update({
    where: { id },
    data: {
      moderationStatus: action === "approve" ? "approved" : "rejected",
      moderatedAt: new Date(),
    },
  });

  return NextResponse.json({
    success: true,
    update: {
      id: updated.id,
      moderationStatus: updated.moderationStatus,
      moderatedAt: updated.moderatedAt?.toISOString(),
    },
  });
}
