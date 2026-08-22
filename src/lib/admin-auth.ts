// Admin auth helper — simple access-code gate (single-instance MVP).
// Access code stored in env JHAMELA_ADMIN_CODE. Defaults to a dev-only value with a warning.
// At scale, replace with proper NextAuth + roles (ARCHITECTURE.md §11). For MVP this is acceptable
// because admin actions are append-only audit events and the boundary is server-side enforced.
import { createHash } from "crypto";

const ADMIN_CODE = process.env.JHAMELA_ADMIN_CODE || "jhamela-dev-admin";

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
