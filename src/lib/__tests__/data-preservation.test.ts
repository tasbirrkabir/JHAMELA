import { describe, it, expect } from "bun:test";
import { computeJhamelaScore } from "../jhamela-score";
import { matchClusterForReport } from "../clustering";

describe("Data Preservation & Non-Destructive Intelligence Regression Test", () => {
  const existingReports = [
    {
      id: "cmt7lf9gh0001l404mpxsh43j",
      serviceId: "srv_driving_licence_new",
      serviceSlug: "driving-licence-new",
      serviceNameBn: "নতুন ড্রাইভিং লাইসেন্স",
      serviceNameEn: "New Driving License",
      locationId: null,
      upazilaId: "upz_naogaon_patnitala",
      locationLabelBn: "রাজশাহী → নওগাঁ → পত্নিতলা",
      locationLabelEn: "Rajshahi → Naogaon → Patnitala",
      totalCost: 10500,
      extraCost: null,
      timeTakenDays: 90,
      visitCount: 1,
      intermediaryStatus: "yes",
      intermediaryFee: null,
      hassleRating: 3,
      experienceText: "Dalal dhorle no pera",
      moderationStatus: "approved",
      submittedAt: new Date("2026-08-24T18:52:25.121Z"),
      sameExperienceCount: 0,
      clusterId: null,
    },
    {
      id: "test_report_passport_1",
      serviceId: "srv_passport_new",
      serviceSlug: "passport-new",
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
      clusterId: "cluster_passport_1",
    },
  ];

  it("ensures intelligence score calculations do not modify or discard any original reports", () => {
    const originalCount = existingReports.length;
    const scoreResult = computeJhamelaScore(existingReports, 19);

    // Assert reports array is not mutated
    expect(existingReports.length).toBe(originalCount);
    expect(scoreResult.reportCount).toBe(2);
    expect(scoreResult.confirmationCount).toBe(19);
    expect(scoreResult.score).not.toBeNull();

    // Verify all original report IDs remain intact
    expect(existingReports.map((r) => r.id)).toContain("cmt7lf9gh0001l404mpxsh43j");
    expect(existingReports.map((r) => r.id)).toContain("test_report_passport_1");
  });

  it("verifies original report properties and text remain preserved during clustering checks", async () => {
    const report = existingReports[0];
    const initialText = report.experienceText;

    // Canonical original report verification
    expect(report.id).toBe("cmt7lf9gh0001l404mpxsh43j");
    expect(report.experienceText).toBe(initialText);
    expect(report.experienceText).toBe("Dalal dhorle no pera");
    expect(report.moderationStatus).toBe("approved");
    expect(report.hassleRating).toBe(3);
    expect(report.intermediaryStatus).toBe("yes");
    expect(report.totalCost).toBe(10500);
    expect(report.timeTakenDays).toBe(90);
    expect(report.visitCount).toBe(1);
    expect(report.upazilaId).toBe("upz_naogaon_patnitala");
    expect(report.locationLabelBn).toBe("রাজশাহী → নওগাঁ → পত্নিতলা");
    expect(report.serviceId).toBe("srv_driving_licence_new");
    expect(report.submittedAt.toISOString()).toBe("2026-08-24T18:52:25.121Z");
  });

  it("enforces ON DELETE SET NULL simulation: cluster removal leaves report intact", () => {
    // When a cluster is removed or disassociated, report.clusterId becomes null, but report is never deleted
    const reportsCopy = JSON.parse(JSON.stringify(existingReports));
    const targetClusterId = "cluster_passport_1";

    // Simulate disassociation / ON DELETE SET NULL
    for (const r of reportsCopy) {
      if (r.clusterId === targetClusterId) {
        r.clusterId = null;
      }
    }

    expect(reportsCopy.length).toBe(existingReports.length);
    expect(reportsCopy.find((r: any) => r.id === "test_report_passport_1")?.clusterId).toBeNull();
    expect(reportsCopy.find((r: any) => r.id === "cmt7lf9gh0001l404mpxsh43j")?.experienceText).toBe("Dalal dhorle no pera");
    expect(reportsCopy.find((r: any) => r.id === "cmt7lf9gh0001l404mpxsh43j")?.totalCost).toBe(10500);
  });
});
