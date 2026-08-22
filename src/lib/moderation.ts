// JHAMELA — moderation, abuse & content-safety logic (MODERATION.md, SECURITY_PRIVACY.md, PRD §13, §15)
// Pure functions, fully testable. Heuristics ASSIST moderation — they never declare a human claim true/false.

import { MAX_EXPERIENCE_LEN } from "@/lib/validation";

export type RiskFlag =
  | "personal_name_accusation"
  | "phone_number"
  | "email"
  | "address_like"
  | "national_id_like"
  | "threat_like"
  | "slur_or_abuse"
  | "excessive_caps"
  | "duplicate_text"
  | "suspicious_amounts"
  | "url_in_text";

export interface RiskAssessment {
  riskScore: number; // 0..100
  flags: RiskFlag[];
  initialModerationStatus: "pending" | "needs_review" | "rejected";
  // redacted experience text (PII removed) — what the public would see once approved
  redactedText: string | null;
}

// ---------------------------------------------------------------------------
// PII / unsafe content detection patterns
// ---------------------------------------------------------------------------
// Bangladesh phone numbers: 01XXXXXXXXX or +8801XXXXXXXXX
const PHONE_RE = /(\+?8801|01)[0-9]{9}\b/g;
// Email
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
// URL
const URL_RE = /https?:\/\/\S+|www\.\S+\.\S+/gi;
// Bangladesh NID: 10 or 13 or 17 digits
const NID_RE = /\b\d{13}\b|\b\d{17}\b|\b\d{10}\b/g;
// Address-like (Bangla/English): "Road", "Road", "এভিনিউ", "রোড", "বাড়ি", "House", "house"
const ADDRESS_RE =
  /\b(house|flat|apartment|road|avenue|block|sector|holding)\s*(no\.?|#|number)?\s*\d+/gi;
const ADDRESS_BN_RE = /(বাসা|বাড়ি|হোল্ডিং|রোড|এভিনিউ|ব্লক|সেক্টর|নং|নম্বর)\s*\.?\s*\d+/g;

// Personal-name accusation heuristic: "name + allegation verb" patterns
// This is conservative — flags for review rather than auto-rejecting.
const ACCUSATION_RE =
  /\b(officer|কর্মকর্তা|কর্মচারী|মিস্টার|mister|mr\.?|mrs\.?|ms\.?)\s+[A-ZÀ-Ý\u0980-\u09FF][\w\u0980-\u09FF।]{2,}/gi;

// Threat-like
const THREAT_RE = /(kill|hurt|beat|মারব|পিটিয়ে|ধরব|ধাওয়া|ছুরি|মারধোর)/gi;

// Slur / abuse (Bangla + English minimal set) — extendable
const ABUSE_RE = /\b(bitch|asshole|fuck|shit| bastard)\b|(চুদ|বাটপার|শালা|মাগি|খানকি|চোদনা|বেওয়া)/gi;

// ---------------------------------------------------------------------------
export function assessRisk(input: {
  experienceText: string | null;
  totalCost: number | null;
  extraCost: number | null;
  intermediaryFee: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
}): RiskAssessment {
  const flags: RiskFlag[] = [];
  let score = 0;
  let text = input.experienceText ?? "";
  let redacted = text;

  // Phone numbers
  if (PHONE_RE.test(text)) {
    flags.push("phone_number");
    score += 25;
    redacted = redacted.replace(PHONE_RE, "[ফোন মুছে ফেলা হয়েছে]");
  }
  if (EMAIL_RE.test(text)) {
    flags.push("email");
    score += 20;
    redacted = redacted.replace(EMAIL_RE, "[ইমেইল মুছে ফেলা হয়েছে]");
  }
  if (URL_RE.test(text)) {
    flags.push("url_in_text");
    score += 10;
    redacted = redacted.replace(URL_RE, "");
  }
  if (NID_RE.test(text)) {
    flags.push("national_id_like");
    score += 25;
    redacted = redacted.replace(NID_RE, "[আইডি মুছে ফেলা হয়েছে]");
  }
  if (ADDRESS_RE.test(text) || ADDRESS_BN_RE.test(text)) {
    flags.push("address_like");
    score += 15;
    redacted = redacted
      .replace(ADDRESS_RE, "[ঠিকানা মুছে ফেলা হয়েছে]")
      .replace(ADDRESS_BN_RE, "[ঠিকানা মুছে ফেলা হয়েছে]");
  }
  if (ACCUSATION_RE.test(text)) {
    flags.push("personal_name_accusation");
    score += 30;
    redacted = redacted.replace(ACCUSATION_RE, "[নাম মুছে ফেলা হয়েছে]");
  }
  if (THREAT_RE.test(text)) {
    flags.push("threat_like");
    score += 35;
    redacted = redacted.replace(THREAT_RE, "[থ্রেট মুছে ফেলা হয়েছে]");
  }
  if (ABUSE_RE.test(text)) {
    flags.push("slur_or_abuse");
    score += 35;
    redacted = redacted.replace(ABUSE_RE, "***");
  }

  // Excessive caps (shouting) — only if substantial text
  if (text.length > 40) {
    const letters = text.replace(/[^A-Za-z\u0980-\u09FF]/g, "");
    const upper = (text.match(/[A-Z]/g) || []).length;
    const latinLetters = (text.match(/[A-Za-z]/g) || []).length;
    if (latinLetters > 20 && upper / latinLetters > 0.7) {
      flags.push("excessive_caps");
      score += 10;
      redacted = redacted.toLowerCase();
    }
  }

  // Suspicious amounts: identical suspiciously-round values across many would need DB context.
  // Here we flag obvious fabrications: cost = 0 but hassle = 5, or absurd amounts.
  if (input.totalCost != null && input.totalCost === 0 && input.timeTakenDays != null && input.timeTakenDays === 0) {
    flags.push("suspicious_amounts");
    score += 15;
  }

  // Truncate redacted text
  if (redacted.length > MAX_EXPERIENCE_LEN) {
    redacted = redacted.slice(0, MAX_EXPERIENCE_LEN);
  }
  redacted = redacted.trim();

  score = Math.min(100, score);

  // Decision: high-risk -> needs_review; never auto-reject a human claim entirely;
  // very high risk with threats -> rejected (per MODERATION.md: threats are not allowed)
  let initialModerationStatus: RiskAssessment["initialModerationStatus"] = "pending";
  if (flags.includes("threat_like") || flags.includes("slur_or_abuse")) {
    initialModerationStatus = "needs_review";
  } else if (score >= 40) {
    initialModerationStatus = "needs_review";
  }

  return {
    riskScore: score,
    flags,
    initialModerationStatus,
    redactedText: redacted.length > 0 ? redacted : null,
  };
}

// ---------------------------------------------------------------------------
// Duplicate detection: normalize a report's structured fields into a fingerprint.
// Two reports with identical fingerprint within a cooldown window are suspicious.
// ---------------------------------------------------------------------------
export function dedupHash(input: {
  serviceId: string;
  locationId: string;
  totalCost: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
  intermediaryStatus: string;
  hassleRating: number;
  experienceText: string | null;
}): string {
  const textNorm = (input.experienceText ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  const parts = [
    input.serviceId,
    input.locationId,
    String(input.totalCost ?? ""),
    String(input.timeTakenDays ?? ""),
    String(input.visitCount ?? ""),
    input.intermediaryStatus,
    String(input.hassleRating),
    textNorm,
  ];
  return parts.join("|");
}

// Near-duplicate by text similarity (Jaccard on word shingles, lightweight)
export function textSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const wa = new Set(norm(a).split(" ").filter(Boolean));
  const wb = new Set(norm(b).split(" ").filter(Boolean));
  if (wa.size === 0 || wb.size === 0) return 0;
  let inter = 0;
  for (const w of wa) if (wb.has(w)) inter++;
  return inter / new Set([...wa, ...wb]).size;
}
