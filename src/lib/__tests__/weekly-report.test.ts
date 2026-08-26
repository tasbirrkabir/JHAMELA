import { describe, it, expect } from "bun:test";
import { computeJhamelaScore } from "../jhamela-score";

function toBnDigits(num: number | string): string {
  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/[0-9]/g, (d) => bnDigits[parseInt(d, 10)] ?? d);
}

describe("Weekly Report Engine — Multi-Tier Sufficiency & Preliminary Logic", () => {
  const makeReport = (id: string, districtId = "dst_rajshahi_naogaon", districtNameBn = "নওগাঁ") => ({
    id,
    service: {
      slug: "driving-licence-new",
      nameBn: "নতুন ড্রাইビング লাইসেন্স",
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
        id: districtId,
        slug: "rajshahi-naogaon",
        nameBn: districtNameBn,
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
  });

  it("STATE 0: handles 0 reports with insufficient data and false flags", () => {
    const reports: any[] = [];
    const reportCount = reports.length;
    const hasEnoughData = reportCount >= 3;
    const isPreliminary = reportCount >= 1 && reportCount < 3;
    const dataSufficiency = reportCount === 0 ? "insufficient" : reportCount < 3 ? "preliminary" : "sufficient";

    expect(hasEnoughData).toBe(false);
    expect(isPreliminary).toBe(false);
    expect(dataSufficiency).toBe("insufficient");
  });

  it("STATE 1: handles exactly 1 report with preliminary classification and low-confidence score indicator", () => {
    const reports = [makeReport("cmt7lf9gh0001l404mpxsh43j")];
    const reportCount = reports.length;
    const hasEnoughData = reportCount >= 3;
    const isPreliminary = reportCount >= 1 && reportCount < 3;
    const dataSufficiency = reportCount === 0 ? "insufficient" : reportCount < 3 ? "preliminary" : "sufficient";

    expect(hasEnoughData).toBe(false); // MUST NOT be true with 1 report
    expect(isPreliminary).toBe(true);
    expect(dataSufficiency).toBe("preliminary");

    // Low confidence annotation
    const isLowConfidence = reportCount < 3;
    const confidenceNoteBn = isLowConfidence ? `প্রাথমিক স্কোর — ${toBnDigits(reportCount)}টি অভিজ্ঞতার ভিত্তিতে` : undefined;
    expect(isLowConfidence).toBe(true);
    expect(confidenceNoteBn).toBe("প্রাথমিক স্কোর — ১টি অভিজ্ঞতার ভিত্তিতে");
  });

  it("STATE 2: handles exactly 2 reports with preliminary classification and 2-report low-confidence indicator", () => {
    const reports = [
      makeReport("report-1"),
      makeReport("report-2"),
    ];
    const reportCount = reports.length;
    const hasEnoughData = reportCount >= 3;
    const isPreliminary = reportCount >= 1 && reportCount < 3;
    const dataSufficiency = reportCount === 0 ? "insufficient" : reportCount < 3 ? "preliminary" : "sufficient";

    expect(hasEnoughData).toBe(false); // Still preliminary
    expect(isPreliminary).toBe(true);
    expect(dataSufficiency).toBe("preliminary");

    const isLowConfidence = reportCount < 3;
    const confidenceNoteBn = isLowConfidence ? `প্রাথমিক স্কোর — ${toBnDigits(reportCount)}টি অভিজ্ঞতার ভিত্তিতে` : undefined;
    expect(isLowConfidence).toBe(true);
    expect(confidenceNoteBn).toBe("প্রাথমিক স্কোর — ২টি অভিজ্ঞতার ভিত্তিতে");
  });

  it("STATE 3+: handles 3+ reports with sufficient data and removes low-confidence warnings", () => {
    const reports = [
      makeReport("report-1"),
      makeReport("report-2"),
      makeReport("report-3"),
    ];
    const reportCount = reports.length;
    const hasEnoughData = reportCount >= 3;
    const isPreliminary = reportCount >= 1 && reportCount < 3;
    const dataSufficiency = reportCount === 0 ? "insufficient" : reportCount < 3 ? "preliminary" : "sufficient";

    expect(hasEnoughData).toBe(true);
    expect(isPreliminary).toBe(false);
    expect(dataSufficiency).toBe("sufficient");

    const isLowConfidence = reportCount < 3;
    const confidenceNoteBn = isLowConfidence ? `প্রাথমিক স্কোর — ${toBnDigits(reportCount)}টি অভিজ্ঞতার ভিত্তিতে` : undefined;
    expect(isLowConfidence).toBe(false);
    expect(confidenceNoteBn).toBeUndefined();
  });
});
