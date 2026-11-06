// JHAMELA - Workplace Experiences Validation & PII Detection Engine
// Source: docs/workplace-experiences/workplace-experiences-trust-and-safety.md

import { z } from "zod";

export const WORKPLACE_DEPARTMENTS = [
  "engineering",
  "design",
  "marketing",
  "sales",
  "operations",
  "support",
  "finance_hr",
  "other",
] as const;

export const WORKPLACE_TENURES = [
  "under_3m",
  "3_to_6m",
  "6_to_12m",
  "1_to_2y",
  "over_2y",
] as const;

export const WORKPLACE_REASONS = [
  "salary_delay",
  "toxic_leadership",
  "excessive_workload",
  "bond_trap",
  "stagnation",
  "relocation",
  "other",
] as const;

export const WORKPLACE_STATUSES = ["former", "current"] as const;

export interface PIIMatch {
  type: "phone" | "email" | "personal_name";
  raw: string;
}

export interface PIIDetectionResult {
  hasPII: boolean;
  matches: PIIMatch[];
}

// Regex Patterns for Bangladesh Phone Numbers
// Matches: 013, 014, 015, 016, 017, 018, 019 formats, with optional +88, spaces, or dashes
// Also supports Bengali numerals: ০, ১, ২, ৩, ৪, ৫, ৬, ৭, ৮, ৯
const BD_PHONE_REGEX =
  /(?:\+?880|01)[3-9][0-9]{8}|(?:\+?৮৮০|০১)[৩-৯][০-৯]{8}|(?:01[3-9][0-9\s-]{8,11})|(?:০১[৩-৯][০-৯\s-]{8,11})/g;

// Regex for Email Addresses
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// Regex for Personal Executive Titles / Names
// Banned honorifics: Mr., Ms., Md., CEO, Managing Director, স্যার, ভাই, আপু, সাহেব following a name or preceding it
const EXECUTIVE_NAME_REGEX =
  /(?:(?:Mr\.|Ms\.|Mrs\.|Md\.|CEO|Director)\s+[A-Z][a-z]+)|(?:[A-Z][a-z]+\s+(?:Sir|Bhai|Apu))|(?:(?:সিইও|ম্যানেজার|ডিরেক্টর)\s+[\u0980-\u09FF]+)|(?:[\u0980-\u09FF]+\s+(?:স্যার|ভাই|আপু|সাহেব))/gi;

/**
 * Detects any personal phone numbers, email addresses, or named individuals
 * in workplace narrative text.
 */
export function detectPII(text: string): PIIDetectionResult {
  const matches: PIIMatch[] = [];

  // Check phones
  const phoneMatches = text.match(BD_PHONE_REGEX);
  if (phoneMatches) {
    for (const p of phoneMatches) {
      // Strip formatting to ensure valid length
      const cleanDigits = p.replace(/[\s-]/g, "");
      if (cleanDigits.length >= 10) {
        matches.push({ type: "phone", raw: p });
      }
    }
  }

  // Check emails
  const emailMatches = text.match(EMAIL_REGEX);
  if (emailMatches) {
    for (const e of emailMatches) {
      matches.push({ type: "email", raw: e });
    }
  }

  // Check executive/personal names
  const nameMatches = text.match(EXECUTIVE_NAME_REGEX);
  if (nameMatches) {
    for (const n of nameMatches) {
      matches.push({ type: "personal_name", raw: n });
    }
  }

  return {
    hasPII: matches.length > 0,
    matches,
  };
}

/**
 * Sanitizes workplace text by masking detected PII tokens with neutral placeholders.
 */
export function sanitizeWorkplaceText(text: string): string {
  let sanitized = text;

  // Replace emails
  sanitized = sanitized.replace(EMAIL_REGEX, "[REDACTED_EMAIL]");

  // Replace phone numbers
  sanitized = sanitized.replace(BD_PHONE_REGEX, "[REDACTED_PHONE]");

  // Replace executive names
  sanitized = sanitized.replace(EXECUTIVE_NAME_REGEX, "[MANAGEMENT]");

  return sanitized.trim();
}

/**
 * Zod validation schema for Workplace Report submission payload.
 */
export const workplaceReportSchema = z.object({
  companyId: z.string().optional().nullable(),
  companyName: z
    .string()
    .min(2, "প্রতিষ্ঠানের নাম কমপক্ষে ২ অক্ষরের হতে হবে")
    .max(100, "প্রতিষ্ঠানের নাম সর্বোচ্চ ১০০ অক্ষরের মধ্যে হতে হবে"),
  industry: z.string().default("other"),
  city: z.string().default("Dhaka"),
  employmentStatus: z.enum(WORKPLACE_STATUSES),
  department: z.enum(WORKPLACE_DEPARTMENTS),
  tenureRange: z.enum(WORKPLACE_TENURES),
  primaryReason: z.enum(WORKPLACE_REASONS),

  // Structured compliance flags
  salaryDelayed: z.boolean().default(false),
  salaryDelayDays: z.number().int().min(0).max(365).optional().nullable(),
  forcedUnpaidOvertime: z.boolean().default(false),
  bondOrCheckRequired: z.boolean().default(false),
  releaseLetterDisputed: z.boolean().default(false),
  verbalAbuseOrHarassment: z.boolean().default(false),

  // Narrative fields
  whatHappened: z
    .string()
    .min(100, "অভিজ্ঞতার বিবরণ কমপক্ষে ১০০ অক্ষরের হতে হবে")
    .max(1500, "বিবরণ সর্বোচ্চ ১৫০০ অক্ষরের মধ্যে হতে হবে"),
  wishIKnew: z
    .string()
    .max(300, "পরামর্শ সর্বোচ্চ ৩০০ অক্ষরের মধ্যে হতে হবে")
    .optional()
    .nullable(),
});

export type WorkplaceReportInput = z.infer<typeof workplaceReportSchema>;
