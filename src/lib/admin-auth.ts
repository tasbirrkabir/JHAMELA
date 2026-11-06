// Admin auth helper - simple access-code gate (single-instance MVP).
// Access code stored in env JHAMELA_ADMIN_CODE. Defaults to a dev-only value with a warning.
// At scale, replace with proper NextAuth + roles (ARCHITECTURE.md §11). For MVP this is acceptable
// because admin actions are append-only audit events and the boundary is server-side enforced.
//
// Brute-force protection: 5 failed attempts per 15 minutes per source IP hash.
// Progressive cooldown: exponential backoff after exceeding limit.
// Successful auth resets the failure counter.
import { createHash } from "crypto";
import { getClientIp } from "@/lib/server-utils";
import { adminBruteForceCheck, adminBruteForceRecordFailure, adminBruteForceReset } from "@/lib/anti-abuse";
import type { NextRequest } from "next/server";

const ADMIN_CODE = process.env.ADMIN_CODE || process.env.JHAMELA_ADMIN_CODE || "jhamela-dev-admin";

export function getAdminCode(): string {
  return ADMIN_CODE;
}

export function verifyAdmin(provided: string | null | undefined): boolean {
  if (!provided) return false;
  const providedHash = createHash("sha256").update(provided).digest("hex");
  const expectedHash = createHash("sha256").update(ADMIN_CODE).digest("hex");
  // constant-time-ish comparison
  if (providedHash.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < providedHash.length; i++) diff |= providedHash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  return diff === 0;
}

export function extractAdminCode(req: Request): string | null {
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7).trim();
  const url = new URL(req.url);
  const q = url.searchParams.get("code");
  if (q) return q;
  return null;
}

/**
 * Full admin auth check with brute-force protection.
 * Call this at the start of every admin endpoint.
 * Returns { authorized: boolean, response?: Response }.
 * If not authorized, `response` contains the appropriate 401/429 error.
 */
export function checkAdminAuth(req: NextRequest): { authorized: boolean; response?: Response } {
  const ipHash = getClientIp(req);

  // Check brute-force cooldown
  const bruteCheck = adminBruteForceCheck(ipHash);
  if (!bruteCheck.allowed) {
    return {
      authorized: false,
      response: new Response(
        JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Authentication failed." } }),
        {
          status: 429,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "retry-after": String(Math.ceil(bruteCheck.retryAfterMs / 1000)),
          },
        }
      ),
    };
  }

  const provided = extractAdminCode(req);

  if (!verifyAdmin(provided)) {
    // Record failure - progressive cooldown if exceeding limit
    adminBruteForceRecordFailure(ipHash);
    return {
      authorized: false,
      response: new Response(
        JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Authentication failed." } }),
        { status: 401, headers: { "content-type": "application/json; charset=utf-8" } }
      ),
    };
  }

  // Successful auth - reset failure counter
  adminBruteForceReset(ipHash);
  return { authorized: true };
}
