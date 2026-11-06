import { describe, it, expect } from "bun:test";
import {
  detectPII,
  sanitizeWorkplaceText,
  workplaceReportSchema,
  WORKPLACE_DEPARTMENTS,
  WORKPLACE_TENURES,
  WORKPLACE_REASONS,
} from "../workplace-validation";

describe("Workplace PII Detection Engine", () => {
  it("detects Bangladeshi phone numbers in various formats", () => {
    const samples = [
      "Contact me at 01712345678 for details",
      "Call +8801812345678 immediately",
      "Phone: 01912-345678 was given",
      "আমার নম্বর ০১৭৯৮৭৬৫৪৩২ এ ফোন দিয়েন",
    ];

    for (const sample of samples) {
      const res = detectPII(sample);
      expect(res.hasPII).toBe(true);
      expect(res.matches.length).toBeGreaterThan(0);
    }
  });

  it("detects corporate and personal email addresses", () => {
    const samples = [
      "Email the founder at founder@agency.com.bd",
      "Send resume to hr.bangladesh@company.org",
      "Contact john_doe123@gmail.com for proofs",
    ];

    for (const sample of samples) {
      const res = detectPII(sample);
      expect(res.hasPII).toBe(true);
      expect(res.matches.some((m) => m.type === "email")).toBe(true);
    }
  });

  it("detects personal executive names and honorifics (Bengali & English)", () => {
    const samples = [
      "The CEO Tanvir is very rude to staff",
      "Mr. Rahman shouted at me in the meeting",
      "আমাদের সিইও আরিফ স্যার বেতন দেননি",
      "ম্যানেজার শাকিল ভাই হুমকি দিয়েছিলেন",
      "তানিয়া আপু রিজাইন করতে দেননি",
    ];

    for (const sample of samples) {
      const res = detectPII(sample);
      expect(res.hasPII).toBe(true);
      expect(res.matches.some((m) => m.type === "personal_name")).toBe(true);
    }
  });

  it("permits safe, objective organizational phrasing", () => {
    const safeSamples = [
      "কোম্পানির ম্যানেজমেন্ট নিয়মিত বেতন ১৫ দিন দেরিতে দিত। কাজের চাপ ছিল প্রচণ্ড।",
      "The management delayed salaries by over 30 days and refused to provide Section 31 release letters.",
      "এইচআর ডিপার্টমেন্ট থেকে কোনো সহযোগিতা পাওয়া যায়নি। ছুটির দিনেও কাজ করতে বাধ্য করা হতো।",
      "Lack of leadership vision and chronic unpaid overtime forced me to resign after 1 year.",
    ];

    for (const sample of safeSamples) {
      const res = detectPII(sample);
      expect(res.hasPII).toBe(false);
      expect(res.matches.length).toBe(0);
    }
  });

  it("sanitizeWorkplaceText replaces detected PII with neutral tokens", () => {
    const dirty = "Call 01711223344 or email boss@company.com about Mr. Rahman";
    const cleaned = sanitizeWorkplaceText(dirty);
    expect(cleaned).not.toContain("01711223344");
    expect(cleaned).not.toContain("boss@company.com");
    expect(cleaned).toContain("[REDACTED_PHONE]");
    expect(cleaned).toContain("[REDACTED_EMAIL]");
    expect(cleaned).toContain("[MANAGEMENT]");
  });
});

describe("Workplace Report Zod Schema Validation", () => {
  const validReport = {
    companyId: "comp_12345",
    companyName: "টেস্ট কোম্পানি লিমিটেড",
    employmentStatus: "former",
    department: "engineering",
    tenureRange: "6_to_12m",
    primaryReason: "salary_delay",
    salaryDelayed: true,
    salaryDelayDays: 35,
    forcedUnpaidOvertime: true,
    bondOrCheckRequired: false,
    releaseLetterDisputed: true,
    verbalAbuseOrHarassment: false,
    whatHappened:
      "কোম্পানিতে জয়েন করার পর থেকেই বেতন মাসের ১৫-২০ তারিখে হতো। তিন মাস পর তা ৩০ দিনে গড়ায়। কোনো টাইমলি কমিউনিকেশন ছিল না। বাধ্য হয়ে পদত্যাগ করেছি।",
    wishIKnew: "অফার লেটার সাইন করার আগে পূর্ববর্তী কর্মীদের সাথে বেতনের নিয়মিততা নিয়ে কথা বলে নেওয়া উচিত।",
  };

  it("validates a compliant workplace report payload", () => {
    const parsed = workplaceReportSchema.safeParse(validReport);
    expect(parsed.success).toBe(true);
  });

  it("rejects narrative text shorter than 100 characters", () => {
    const short = { ...validReport, whatHappened: "বেতন দেয় না, খুব বাজে অফিস।" };
    const parsed = workplaceReportSchema.safeParse(short);
    expect(parsed.success).toBe(false);
  });

  it("rejects invalid department or tenure enum values", () => {
    const invalidDept = { ...validReport, department: "secret_hacker_team" };
    expect(workplaceReportSchema.safeParse(invalidDept).success).toBe(false);

    const invalidTenure = { ...validReport, tenureRange: "10_years_exact" };
    expect(workplaceReportSchema.safeParse(invalidTenure).success).toBe(false);
  });

  it("canonical enum arrays match specification", () => {
    expect(WORKPLACE_DEPARTMENTS).toContain("engineering");
    expect(WORKPLACE_DEPARTMENTS).toContain("design");
    expect(WORKPLACE_TENURES).toContain("under_3m");
    expect(WORKPLACE_TENURES).toContain("over_2y");
    expect(WORKPLACE_REASONS).toContain("salary_delay");
    expect(WORKPLACE_REASONS).toContain("bond_trap");
  });
});
