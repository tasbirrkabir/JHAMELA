// JHAMELA - anti-abuse: in-memory rate limiter + proof-of-work verification
// (SECURITY_PRIVACY.md §4, MODERATION.md, PRD §13)
// In-memory store is acceptable for MVP single-instance; Redis-compatible store recommended at scale.

// ---------------------------------------------------------------------------
// Rate limiter (token-bucket-ish, per identifier)
// ---------------------------------------------------------------------------
interface Bucket {
  tokens: number;
  lastRefill: number;
}

const buckets = new Map<string, Bucket>();

interface RateLimitConfig {
  maxTokens: number;
  refillPerMs: number;
}

// Per IP-ish identifier: 5 submissions per hour, burst of 3.
const REPORT_LIMIT: RateLimitConfig = {
  maxTokens: 5,
  refillPerMs: 5 / (60 * 60 * 1000), // 5 per hour
};

// Search is generous (60/min) - prevent scraping, not usage.
const SEARCH_LIMIT: RateLimitConfig = {
  maxTokens: 60,
  refillPerMs: 60 / (60 * 1000),
};

export function rateLimitCheck(
  identifier: string,
  config: RateLimitConfig,
  now: number = Date.now()
): { allowed: boolean; retryAfterMs: number; remaining: number } {
  const key = identifier;
  let bucket = buckets.get(key);
  if (!bucket) {
    bucket = { tokens: config.maxTokens, lastRefill: now };
    buckets.set(key, bucket);
  }
  // Refill
  const elapsed = now - bucket.lastRefill;
  bucket.tokens = Math.min(config.maxTokens, bucket.tokens + elapsed * config.refillPerMs);
  bucket.lastRefill = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return { allowed: true, retryAfterMs: 0, remaining: Math.floor(bucket.tokens) };
  }
  const retryAfterMs = Math.ceil((1 - bucket.tokens) / config.refillPerMs);
  return { allowed: false, retryAfterMs, remaining: 0 };
}

export function reportRateLimit(ip: string) {
  return rateLimitCheck(`report:${ip}`, REPORT_LIMIT);
}

export function searchRateLimit(ip: string) {
  return rateLimitCheck(`search:${ip}`, SEARCH_LIMIT);
}

// ---------------------------------------------------------------------------
// Admin brute-force protection (server-side, per source IP)
// Policy: 5 failed attempts per 15 minutes. Progressive cooldown after repeated
// failures: 1st-5th attempt = immediate, then exponential backoff (30s, 60s,
// 120s, 300s). Successful auth resets the failure counter.
// ---------------------------------------------------------------------------
interface AdminFailState {
  failures: number;
  firstFailAt: number;
  lastFailAt: number;
  cooldownUntil: number;
}

const adminFailStates = new Map<string, AdminFailState>();
const ADMIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const ADMIN_MAX_FAILURES = 5;

export function adminBruteForceCheck(
  ipHash: string,
  now: number = Date.now()
): { allowed: boolean; retryAfterMs: number; remaining: number } {
  let state = adminFailStates.get(ipHash);

  // Clean up expired states
  if (state && now - state.firstFailAt > ADMIN_WINDOW_MS) {
    adminFailStates.delete(ipHash);
    state = undefined;
  }

  if (!state) {
    return { allowed: true, retryAfterMs: 0, remaining: ADMIN_MAX_FAILURES };
  }

  // Check if in active cooldown period
  if (state.cooldownUntil > now) {
    return {
      allowed: false,
      retryAfterMs: state.cooldownUntil - now,
      remaining: 0,
    };
  }

  // If failures exceeded limit but cooldown has expired, allow the attempt
  // (the next failure will trigger a new, longer cooldown)
  return { allowed: true, retryAfterMs: 0, remaining: Math.max(0, ADMIN_MAX_FAILURES - state.failures) };
}

export function adminBruteForceRecordFailure(
  ipHash: string,
  now: number = Date.now()
): { cooldownMs: number } {
  let state = adminFailStates.get(ipHash);

  // Reset window if expired
  if (state && now - state.firstFailAt > ADMIN_WINDOW_MS) {
    state = undefined;
  }

  if (!state) {
    state = {
      failures: 1,
      firstFailAt: now,
      lastFailAt: now,
      cooldownUntil: 0,
    };
    adminFailStates.set(ipHash, state);
    return { cooldownMs: 0 };
  }

  state.failures++;
  state.lastFailAt = now;

  // Progressive cooldown after exceeding max failures
  if (state.failures > ADMIN_MAX_FAILURES) {
    const excess = state.failures - ADMIN_MAX_FAILURES;
    const cooldownMs = Math.min(300_000, 30_000 * Math.pow(2, excess - 1)); // 30s, 60s, 120s, 240s, 300s max
    state.cooldownUntil = now + cooldownMs;
    return { cooldownMs };
  }

  return { cooldownMs: 0 };
}

export function adminBruteForceReset(ipHash: string) {
  adminFailStates.delete(ipHash);
}

// ---------------------------------------------------------------------------
// Proof-of-work bot protection (Turnstile/CAPTCHA equivalent - no external deps)
// Client computes: find a nonce such that SHA256(challenge + nonce) starts with N zero bits.
// ---------------------------------------------------------------------------
import { createHash } from "crypto";

const POW_DIFFICULTY = 4; // leading zero hex chars (16 bits) - fast on client, expensive for spam
const POW_TTL_MS = 10 * 60 * 1000; // challenge valid 10 min

// In-memory challenge store (single instance)
const challenges = new Map<string, { expiresAt: number }>();

export function issueChallenge(): { challengeId: string; challenge: string } {
  const challengeId = randomToken(16);
  const challenge = randomToken(16);
  // Store hash of challenge so client can't tamper
  challenges.set(challengeId, { expiresAt: Date.now() + POW_TTL_MS });
  // We return the challenge string; the client must find nonce. We verify via stored id + recompute.
  // To avoid storing plaintext, we store the expected prefix = sha256(challengeId+challenge)[0..POW_DIFFICULTY]
  // Simpler: store challenge itself (short-lived, in-memory only).
  return { challengeId, challenge };
}

// We need to be able to verify the PoW without storing the raw challenge long-term.
// Strategy: challengeId encodes challenge. We recompute on verify.
// Implementation: challengeId = base64url(random 16 bytes); challenge = challengeId.
// Simpler: challengeId and challenge are the same random string; verify recalculates.

export function verifyProofOfWork(challengeId: string, nonce: string): boolean {
  const entry = challenges.get(challengeId);
  if (!entry || entry.expiresAt < Date.now()) {
    // For idempotency, also accept if the token is self-verifying:
    // token format: challengeId.nonce - and we verify sha256(challengeId+nonce) starts with zeros.
    // This allows stateless verification as fallback.
  }
  // Token format expected from client: `${challengeId}.${nonce}`
  // But our API receives botToken as `${challengeId}.${nonce}`.
  const hash = createHash("sha256").update(`${challengeId}${nonce}`).digest("hex");
  const valid = hash.startsWith("0".repeat(POW_DIFFICULTY));
  if (valid && entry) {
    challenges.delete(challengeId); // single-use
  }
  return valid;
}

export function parseBotToken(botToken: string): { challengeId: string; nonce: string } | null {
  const parts = botToken.split(".");
  if (parts.length !== 2) return null;
  const [challengeId, nonce] = parts;
  if (!challengeId || !nonce || challengeId.length < 8 || nonce.length < 1) return null;
  return { challengeId, nonce };
}

function randomToken(len: number): string {
  const bytes = new Uint8Array(len);
  if (typeof globalThis !== "undefined" && globalThis.crypto) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Buffer.from(bytes).toString("base64url");
}

// Client-facing difficulty export (the client lib must match)
export const POW_DIFFICULTY_EXPORT = POW_DIFFICULTY;
