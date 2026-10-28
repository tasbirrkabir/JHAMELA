import { describe, it, expect } from "bun:test";
import {
  computeCompanyScorecard,
  applyKAnonymityGate,
  type WorkplaceReportRecord,
} from "../workplace-aggregation";

describe("Workplace Aggregation Engine", () => {
  const mockReports: WorkplaceReportRecord[] = [
    {
      id: "rep_1",
      companyId: "comp_1",
      employmentStatus: "former",
      department: "engineering",
      tenureRange: "6_to_12m",
      primaryReason: "salary_delay",
      salaryDelayed: true,
      salaryDelayDays: 30,
      forcedUnpaidOvertime: true,
      bondOrCheckRequired: false,
      releaseLetterDisputed: true,
      verbalAbuseOrHarassment: false,
      whatHappened: "বেতন প্রতি মাসে ২০ থেকে ৩০ দিন দেরিতে পেত।",
      wishIKnew: "অফার লেটার যাচাই করুন।",
      sameExperienceCount: 5,
      submittedAt: new Date(),
    },
    {
      id: "rep_2",
      companyId: "comp_1",
      employmentStatus: "former",
      department: "engineering",
      tenureRange: "1_to_2y",
      primaryReason: "salary_delay",
      salaryDelayed: true,
      salaryDelayDays: 45,
      forcedUnpaidOvertime: true,
      bondOrCheckRequired: true,
      releaseLetterDisputed: false,
      verbalAbuseOrHarassment: true,
      whatHappened: "বন্ড সাইন করিয়ে আটকে রাখা হয়েছিল।",
      wishIKnew: "বন্ডে সাইন করবেন না।",
      sameExperienceCount: 2,
      submittedAt: new Date(),
    },
    {
      id: "rep_3",
      companyId: "comp_1",
      employmentStatus: "former",
      department: "design",
      tenureRange: "3_to_6m",
      primaryReason: "excessive_workload",
      salaryDelayed: false,
      salaryDelayDays: null,
      forcedUnpaidOvertime: true,
      bondOrCheckRequired: false,
      releaseLetterDisputed: false,
      verbalAbuseOrHarassment: false,
      whatHappened: "রাত ১২টা পর্যন্ত কাজের চাপ দেওয়া হতো।",
      wishIKnew: "কাজের পরিবেশ ভালো নয়।",
      sameExperienceCount: 0,
      submittedAt: new Date(),
    },
    {
      id: "rep_4",
      companyId: "comp_1",
      employmentStatus: "current",
      department: "marketing",
      tenureRange: "over_2y",
      primaryReason: "toxic_leadership",
      salaryDelayed: true,
      salaryDelayDays: 15,
      forcedUnpaidOvertime: false,
      bondOrCheckRequired: false,
      releaseLetterDisputed: false,
      verbalAbuseOrHarassment: true,
      whatHappened: "ম্যানেজমেন্টের আচরণ অত্যন্ত খারাপ।",
      wishIKnew: "সতর্ক থাকুন।",
      sameExperienceCount: 1,
      submittedAt: new Date(),
    },
  ];

  it("computes accurate aggregate metrics across multiple reports", () => {
    const scorecard = computeCompanyScorecard(mockReports);

    expect(scorecard.totalReports).toBe(4);
    // 3 out of 4 had salaryDelayed (75%)
    expect(scorecard.salaryDelayRate).toBe(75);
    // Average delay of those 3: (30 + 45 + 15) / 3 = 30
    expect(scorecard.avgSalaryDelayDays).toBe(30);
    // 3 out of 4 had overtime (75%)
    expect(scorecard.overtimeRate).toBe(75);
    // 1 out of 4 had bondRequired (25%)
    expect(scorecard.bondTrapRate).toBe(25);
    // 1 out of 4 had releaseLetterDisputed (25%)
    expect(scorecard.releaseDisputeRate).toBe(25);
    // 2 out of 4 had verbalAbuse (50%)
    expect(scorecard.verbalAbuseRate).toBe(50);

    // Top exit reason should be salary_delay (2 reports = 50%)
    expect(scorecard.topExitReasons[0].reason).toBe("salary_delay");
    expect(scorecard.topExitReasons[0].count).toBe(2);
    expect(scorecard.topExitReasons[0].percentage).toBe(50);
  });

  it("handles empty reports array gracefully without throwing", () => {
    const emptyScorecard = computeCompanyScorecard([]);
    expect(emptyScorecard.totalReports).toBe(0);
    expect(emptyScorecard.salaryDelayRate).toBe(0);
    expect(emptyScorecard.avgSalaryDelayDays).toBe(0);
    expect(emptyScorecard.topExitReasons).toEqual([]);
  });

  it("enforces k-anonymity gate when total reports < 3", () => {
    const twoReports = mockReports.slice(0, 2);
    const scorecard = computeCompanyScorecard(twoReports);
    const gated = applyKAnonymityGate(scorecard, twoReports, 3);

    expect(gated.isGated).toBe(true);
    expect(gated.requiredCount).toBe(3);
    expect(gated.currentCount).toBe(2);
    // When gated, individual story texts are hidden
    for (const story of gated.stories) {
      expect(story.whatHappened).toBeNull();
      expect(story.wishIKnew).toBeNull();
    }
  });

  it("unlocks full story narratives when total reports >= 3", () => {
    const threeReports = mockReports.slice(0, 3);
    const scorecard = computeCompanyScorecard(threeReports);
    const unlocked = applyKAnonymityGate(scorecard, threeReports, 3);

    expect(unlocked.isGated).toBe(false);
    expect(unlocked.stories[0].whatHappened).toBeTruthy();
    expect(unlocked.stories[0].wishIKnew).toBeTruthy();
  });
});
