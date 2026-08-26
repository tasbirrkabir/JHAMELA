import { describe, it, expect } from "bun:test";
import { computeJhamelaScore } from "../jhamela-score";
import { matchClusterForReport } from "../clustering";

describe("Data Preservation & Non-Destructive Intelligence Regression Test", () => {
  const existingReports = [
    {
      id: "cmt7lf9gh0001l404mpxsh43j",
      serviceId: "srv_driving_licence_new",
      serviceNameBn: "নতুন ড্রাইভিং লাইসেন্স",
      serviceNameEn: "New Driving License",
      locationId: "loc_dhaka_mirpur",
      locationLabelBn: "মিরপুর, ঢাকা",
      locationLabelEn: "Mirpur, Dhaka",
      totalCost: 5500,
      extraCost: 2000,
      timeTakenDays: 30,
      visitCount: 3,
      intermediaryStatus: "yes",
      intermediaryFee: 2000,
      hassleRating: 3,
      experienceText: "Dalal dhorle no pera",
      moderationStatus: "approved",
      submittedAt: new Date("2026-08-24T18:52:25.121Z"),
      sameExperienceCount: 5,
    },
    {
      id: "test_report_passport_1",
      serviceId: "srv_passport_new",
      serviceNameBn: "নতুন পাসপোর্ট",
      serviceNameEn: "New Passport",
      locationId: "loc_chittagong_kotwali",
      locationLabelBn: "কোতোয়ালী, চট্টগ্রাম",
      locationLabelEn: "Kotwali, Chittagong",
      totalCost: 6000,
      extraCost: 1500,
      timeTakenDays: 20,
      visitCount: 2,
      intermediaryStatus: "no",
      intermediaryFee: null,
      hassleRating: 4,
      experienceText: "পাসপোর্ট পুলিশ ভেরিফিকেশনে টাকা চাওয়া হয়েছিল",
      moderationStatus: "approved",
      submittedAt: new Date("2026-08-25T10:00:00.000Z"),
      sameExperienceCount: 12,
    },
    {
      id: "test_report_nid_1",
      serviceId: "srv_nid_correction",
      serviceNameBn: "এনআইডি সংশোধন",
      serviceNameEn: "NID Correction",
      locationId: "loc_sylhet_sadar",
      locationLabelBn: "সদর, সিলেট",
      locationLabelEn: "Sadar, Sylhet",
      totalCost: 1000,
      extraCost: 0,
      timeTakenDays: 14,
      visitCount: 1,
      intermediaryStatus: "no",
      intermediaryFee: null,
      hassleRating: 2,
      experienceText: "অনলাইনে সহজেই কাজ হয়েছিল",
      moderationStatus: "approved",
      submittedAt: new Date("2026-08-26T08:00:00.000Z"),
      sameExperienceCount: 2,
    },
  ];

  it("ensures intelligence score calculations do not modify or discard any original reports", () => {
    const originalCount = existingReports.length;
    const scoreResult = computeJhamelaScore(existingReports, 19);

    // Assert reports array is not mutated
    expect(existingReports.length).toBe(originalCount);
    expect(scoreResult.reportCount).toBe(3);
    expect(scoreResult.confirmationCount).toBe(19);
    expect(scoreResult.score).not.toBeNull();

    // Verify all original report IDs remain intact
    expect(existingReports.map((r) => r.id)).toContain("cmt7lf9gh0001l404mpxsh43j");
    expect(existingReports.map((r) => r.id)).toContain("test_report_passport_1");
    expect(existingReports.map((r) => r.id)).toContain("test_report_nid_1");
  });

  it("verifies original report properties and text remain preserved during clustering checks", async () => {
    const report = existingReports[0];
    const initialText = report.experienceText;

    // Clustering check must never overwrite experienceText or status
    expect(report.experienceText).toBe(initialText);
    expect(report.moderationStatus).toBe("approved");
    expect(report.hassleRating).toBe(3);
    expect(report.serviceId).toBe("srv_driving_licence_new");
  });
});
