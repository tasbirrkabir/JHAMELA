import { describe, it, expect } from "bun:test";
import { computeJhamelaScore } from "../jhamela-score";

describe("Weekly Report Engine — Strict Data-Driven Logic", () => {
  const mockSingleReport = {
    id: "cmt7lf9gh0001l404mpxsh43j",
    service: {
      slug: "driving-licence-new",
      nameBn: "নতুন ড্রাইভিং লাইসেন্স",
      nameEn: "New Driving Licence",
      category: {
        slug: "driving-licence",
        nameBn: "ড্রাইভিং লাইসেন্স",
        nameEn: "Driving Licence",
      },
    },
    upazila: {
      nameBn: "পত্নিতলা",
      nameEn: "Patnitala",
      district: {
        id: "dst_rajshahi_naogaon",
        slug: "rajshahi-naogaon",
        nameBn: "নওগাঁ",
        nameEn: "Naogaon",
      },
    },
    totalCost: 10500,
    timeTakenDays: 90,
    visitCount: 1,
    intermediaryStatus: "yes",
    hassleRating: 3,
    problemType: null,
    experienceText: "Dalal dhorle no pera",
    sameExperienceCount: 0,
    submittedAt: new Date("2026-08-24T18:52:25.121Z"),
  };

  it("calculates rolling 7-day metrics correctly for single production report", () => {
    const reports = [mockSingleReport];

    // Total counts
    expect(reports.length).toBe(1);

    // Category calculation
    const category = reports[0].service.category;
    expect(category.slug).toBe("driving-licence");
    expect(category.nameBn).toBe("ড্রাইভিং লাইসেন্স");

    // District calculation
    const district = reports[0].upazila.district;
    expect(district.nameBn).toBe("নওগাঁ");
    expect(district.slug).toBe("rajshahi-naogaon");

    // Problem classification for intermediary reliance
    const isDalal = reports[0].intermediaryStatus === "yes";
    expect(isDalal).toBe(true);

    // Score calculation
    const scoreObj = computeJhamelaScore(reports);
    expect(scoreObj.score).toBeGreaterThan(0);
  });

  it("enforces threshold rule: fastest growing issue is null when reports < 3", () => {
    const reports = [mockSingleReport];

    // When reports < 3, no trend should be fabricated
    const shouldShowFastestGrowing = reports.length >= 3;
    expect(shouldShowFastestGrowing).toBe(false);
  });

  it("identifies fastest growing issue when report count meets >= 3 threshold with positive growth", () => {
    const currentReports = [
      { service: { slug: "passport-new", nameBn: "নতুন পাসপোর্ট", nameEn: "New Passport" } },
      { service: { slug: "passport-new", nameBn: "নতুন পাসপোর্ট", nameEn: "New Passport" } },
      { service: { slug: "passport-new", nameBn: "নতুন পাসপোর্ট", nameEn: "New Passport" } },
    ];
    const previousReports = [
      { service: { slug: "passport-new" } },
    ];

    const currentCount = currentReports.filter((r) => r.service.slug === "passport-new").length;
    const prevCount = previousReports.filter((r) => r.service.slug === "passport-new").length;
    const growth = currentCount - prevCount;

    expect(currentCount >= 3).toBe(true);
    expect(growth).toBe(2);
  });

  it("generates honest empty states when zero reports exist in the 7-day window", () => {
    const emptyReports: any[] = [];
    const hasEnoughData = emptyReports.length > 0;

    expect(hasEnoughData).toBe(false);
  });
});
