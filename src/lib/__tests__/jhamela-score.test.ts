import { describe, it, expect } from "bun:test";
import { computeJhamelaScore } from "../jhamela-score";

describe("Jhamela Score Engine", () => {
  it("returns null score when reports are empty", () => {
    const res = computeJhamelaScore([]);
    expect(res.score).toBeNull();
    expect(res.level).toBe("not_enough_data");
    expect(res.confidence).toBe("insufficient");
  });

  it("calculates high score for severe hassle, dalal presence, and delays", () => {
    const mockReports = [
      {
        hassleRating: 5,
        totalCost: 15000,
        extraCost: 5000,
        intermediaryStatus: "yes",
        intermediaryFee: 3000,
        timeTakenDays: 45,
        visitCount: 5,
        problemType: "fraud",
        submittedAt: new Date(),
      },
      {
        hassleRating: 4,
        totalCost: 8000,
        extraCost: 2000,
        intermediaryStatus: "yes",
        intermediaryFee: 1500,
        timeTakenDays: 30,
        visitCount: 3,
        problemType: "harassment",
        submittedAt: new Date(),
      },
      {
        hassleRating: 5,
        totalCost: 12000,
        extraCost: 4000,
        intermediaryStatus: "no",
        timeTakenDays: 60,
        visitCount: 4,
        problemType: "money",
        submittedAt: new Date(),
      },
    ];

    const res = computeJhamelaScore(mockReports, 10);
    expect(res.score).not.toBeNull();
    expect(res.score!).toBeGreaterThanOrEqual(7.0);
    expect(res.level).toBe("high");
    expect(res.reportCount).toBe(3);
    expect(res.confirmationCount).toBe(10);
  });

  it("calculates low score for smooth and zero-extra-cost experiences", () => {
    const mockReports = [
      {
        hassleRating: 1,
        totalCost: 500,
        extraCost: 0,
        intermediaryStatus: "no",
        timeTakenDays: 2,
        visitCount: 1,
        problemType: "other",
        submittedAt: new Date(),
      },
      {
        hassleRating: 2,
        totalCost: 600,
        extraCost: 0,
        intermediaryStatus: "no",
        timeTakenDays: 3,
        visitCount: 1,
        problemType: "other",
        submittedAt: new Date(),
      },
      {
        hassleRating: 1,
        totalCost: 450,
        extraCost: 0,
        intermediaryStatus: "no",
        timeTakenDays: 1,
        visitCount: 1,
        problemType: "other",
        submittedAt: new Date(),
      },
    ];

    const res = computeJhamelaScore(mockReports, 0);
    expect(res.score).not.toBeNull();
    expect(res.score!).toBeLessThan(4.0);
    expect(res.level).toBe("low");
  });
});
