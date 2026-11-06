import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { db } from "@/lib/db";
import { computeCompanyScorecard, applyKAnonymityGate } from "../workplace-aggregation";

describe("Workplace Database & Route Integration", () => {
  let createdCompanyId: string;

  beforeAll(async () => {
    // Dynamically insert test company to simulate user-submitted company
    const comp = await db.company.create({
      data: {
        slug: "test-brain-station-23",
        nameBn: "ব্রেন স্টেশন ২৩ টেস্ট",
        nameEn: "Brain Station 23 Test",
        industry: "tech",
        city: "Dhaka",
        active: true,
      },
    });
    createdCompanyId = comp.id;
  });

  afterAll(async () => {
    if (createdCompanyId) {
      await db.company.deleteMany({ where: { id: createdCompanyId } });
    }
  });

  it("queries companies correctly from the database", async () => {
    const companies = await db.company.findMany({
      where: { active: true },
      take: 10,
    });

    expect(companies.length).toBeGreaterThan(0);
    expect(companies[0].slug).toBeDefined();
    expect(companies[0].nameBn).toBeDefined();
    expect(companies[0].nameEn).toBeDefined();
  });

  it("retrieves single company by slug with relations", async () => {
    const company = await db.company.findUnique({
      where: { slug: "test-brain-station-23" },
      include: {
        workplaceReports: { where: { moderationStatus: "approved" } },
        officialResponse: true,
      },
    });

    expect(company).not.toBeNull();
    if (company) {
      expect(company.nameEn).toBe("Brain Station 23 Test");
      const scorecard = computeCompanyScorecard(company.workplaceReports);
      expect(scorecard).toBeDefined();
      const gated = applyKAnonymityGate(scorecard, company.workplaceReports, 3);
      expect(gated).toBeDefined();
    }
  });

  it("correctly identifies company industry categories", async () => {
    const techCompanies = await db.company.findMany({
      where: { industry: "tech", active: true },
    });
    expect(techCompanies.length).toBeGreaterThanOrEqual(1);
  });
});
