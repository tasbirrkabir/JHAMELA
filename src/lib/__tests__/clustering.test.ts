import { describe, it, expect } from "bun:test";
import { PRESEEDED_CLUSTERS } from "../clustering";

describe("Issue Clustering Definitions", () => {
  it("contains critical pre-seeded clusters for Bangladesh public friction", () => {
    expect(PRESEEDED_CLUSTERS.length).toBeGreaterThanOrEqual(4);

    const slugs = PRESEEDED_CLUSTERS.map((c) => c.slug);
    expect(slugs).toContain("passport-police-verification-dalal");
    expect(slugs).toContain("nid-correction-server-rejection");
    expect(slugs).toContain("driving-license-biometric-token");
    expect(slugs).toContain("courier-parcel-delivery-delay");
  });

  it("each cluster has titleBn, titleEn, keywords and valid data", () => {
    for (const c of PRESEEDED_CLUSTERS) {
      expect(c.titleBn).toBeTruthy();
      expect(c.titleEn).toBeTruthy();
      expect(c.keywords.length).toBeGreaterThan(0);
      expect(c.tags.length).toBeGreaterThan(0);
    }
  });
});
