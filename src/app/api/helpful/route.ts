import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { helpfulnessVoteSchema } from "@/lib/validation";
import { getClientIp, errorResponse } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetType = searchParams.get("targetType");
  const targetId = searchParams.get("targetId");

  if (!targetType || !targetId) {
    return errorResponse("BAD_REQUEST", "targetType and targetId are required");
  }

  const clientIp = getClientIp(req);

  const [helpfulCount, notHelpfulCount, userVote] = await Promise.all([
    db.helpfulnessVote.count({
      where: { targetType, targetId, isHelpful: true },
    }),
    db.helpfulnessVote.count({
      where: { targetType, targetId, isHelpful: false },
    }),
    db.helpfulnessVote.findUnique({
      where: {
        targetType_targetId_clientIpHash: {
          targetType,
          targetId,
          clientIpHash: clientIp,
        },
      },
    }),
  ]);

  return NextResponse.json({
    targetType,
    targetId,
    helpfulCount,
    notHelpfulCount,
    totalVotes: helpfulCount + notHelpfulCount,
    userVoted: userVote ? (userVote.isHelpful ? "helpful" : "not_helpful") : null,
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("BAD_REQUEST", "Invalid JSON body");
  }

  const parsed = helpfulnessVoteSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse("VALIDATION_ERROR", "Invalid input", parsed.error.flatten().fieldErrors);
  }

  const { targetType, targetId, isHelpful } = parsed.data;
  const clientIp = getClientIp(req);

  // Upsert vote by (targetType, targetId, clientIpHash)
  await db.helpfulnessVote.upsert({
    where: {
      targetType_targetId_clientIpHash: {
        targetType,
        targetId,
        clientIpHash: clientIp,
      },
    },
    update: {
      isHelpful,
    },
    create: {
      targetType,
      targetId,
      isHelpful,
      clientIpHash: clientIp,
    },
  });

  const [helpfulCount, notHelpfulCount] = await Promise.all([
    db.helpfulnessVote.count({
      where: { targetType, targetId, isHelpful: true },
    }),
    db.helpfulnessVote.count({
      where: { targetType, targetId, isHelpful: false },
    }),
  ]);

  return NextResponse.json({
    success: true,
    helpfulCount,
    notHelpfulCount,
    totalVotes: helpfulCount + notHelpfulCount,
    userVoted: isHelpful ? "helpful" : "not_helpful",
  });
}
