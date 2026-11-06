// POST /api/bot/challenge - issue a proof-of-work challenge (CAPTCHA equivalent)
import { NextRequest } from "next/server";
import { issueChallenge, searchRateLimit } from "@/lib/anti-abuse";
import { getClientIp, json } from "@/lib/server-utils";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = searchRateLimit(ip);
  if (!rl.allowed) {
    return json({ error: { code: "RATE_LIMITED", message: "Too many requests." } }, 429);
  }
  const { challengeId, challenge } = issueChallenge();
  return json({ challengeId, challenge });
}
