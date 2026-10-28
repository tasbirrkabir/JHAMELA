import { describe, it, expect } from "bun:test";
import { db } from "@/lib/db";
import { computeCompanyScorecard, applyKAnonymityGate } from "../workplace-aggregation";

describe("Workplace Database & Route Integration", () => {
  it("queries seeded companies correctly from the database", async () => {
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
      where: { slug: "brain-station-23" },
      include: {
        workplaceReports: { where: { moderationStatus: "approved" } },
        officialResponse: true,
      },
    });

    expect(company).not.toBeNull();
    if (company) {
      expect(company.nameEn).toBe("Brain Station 23");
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

    const bankCompanies = await db.company.findMany({
      where: { industry: "bank", active: true },
    });
    expect(bankCompanies.length).toBeGreaterThanOrEqual(1);
  });
});
