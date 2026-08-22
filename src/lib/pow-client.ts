// JHAMELA — client-side proof-of-work helper (bot protection equivalent)
// Matches server POW_DIFFICULTY (4 leading zero hex chars).

const POW_DIFFICULTY = 4; // must match server

async function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomString(len: number): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  // base64url
  let s = btoa(String.fromCharCode(...bytes));
  s = s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return s;
}

// Compute a PoW token for the given challenge. Returns `${challengeId}.${nonce}`.
// Server verifies: sha256(challengeId + nonce) must start with POW_DIFFICULTY zero hex chars.
export async function solveChallenge(challengeId: string, _challenge: string): Promise<string> {
  void _challenge; // server-side entropy; client solves on challengeId
  const target = "0".repeat(POW_DIFFICULTY);
  let nonce = 0;
  for (;;) {
    const hash = await sha256Hex(`${challengeId}${nonce}`);
    if (hash.startsWith(target)) {
      return `${challengeId}.${nonce}`;
    }
    nonce++;
    if (nonce > 2_000_000) {
      // Safety abort — should never hit with difficulty 4 (~65k avg tries)
      return `${challengeId}.${Date.now()}`;
    }
    // Yield to UI thread periodically
    if (nonce % 5000 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
}

// Generate a fresh challengeId locally as a fallback (client-only).
export function localChallengeId(): string {
  return randomString(16);
}

// Fetch challenge from server then solve.
export async function fetchBotToken(): Promise<string> {
  const res = await fetch("/api/bot/challenge", { method: "POST" });
  if (!res.ok) throw new Error("challenge_fetch_failed");
  const data = await res.json();
  return solveChallenge(data.challengeId, data.challenge);
}
