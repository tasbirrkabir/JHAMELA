import { describe, it, expect } from "bun:test";
import { db } from "@/lib/db";
import { toReportDTO } from "@/lib/server-utils";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import { computeAggregate } from "@/lib/aggregation";

describe("All Public Entity & Page Database Queries", () => {
  it("queries approved reports correctly", async () => {
    const reportsRaw = await db.report.findMany({
      where: { moderationStatus: "approved" },
      include: {
        service: { include: { category: true } },
        location: true,
        upazila: {
          include: {
            district: {
              include: { division: true },
            },
          },
        },
        cluster: true,
      },
      take: 10,
    });

    expect(Array.isArray(reportsRaw)).toBe(true);
    if (reportsRaw.length > 0) {
      const dtos = reportsRaw.map(toReportDTO);
      expect(dtos[0].id).toBeDefined();
      expect(dtos[0].serviceNameBn).toBeDefined();
    }
  });

  it("queries single approved report correctly", async () => {
    const report = await db.report.findFirst({
      where: { moderationStatus: "approved" },
      include: {
        service: { include: { category: true } },
        location: true,
        upazila: {
          include: {
            district: {
              include: { division: true },
            },
          },
        },
        cluster: true,
      },
    });

    if (report) {
      const dto = toReportDTO(report);
      expect(dto.id).toBe(report.id);
    } else {
      expect(report).toBeNull();
    }
  });

  it("queries all services correctly", async () => {
    const services = await db.service.findMany({
      where: { active: true },
      include: {
        category: true,
        _count: {
          select: {
            reports: { where: { moderationStatus: "approved" } },
          },
        },
      },
    });

    expect(services.length).toBeGreaterThan(0);
  });

  it("queries single service by slug correctly", async () => {
    const service = await db.service.findFirst({
      where: { active: true },
      include: { category: true },
    });

    expect(service).not.toBeNull();
    if (service) {
      const reports = await db.report.findMany({
        where: { serviceId: service.id, moderationStatus: "approved" },
      });
      const agg = computeAggregate(reports);
      expect(agg).toBeDefined();
    }
  });

  it("queries all categories correctly", async () => {
    const categories = await db.category.findMany({
      where: { active: true },
      include: {
        services: {
          where: { active: true },
          include: {
            _count: {
              select: {
                reports: { where: { moderationStatus: "approved" } },
              },
            },
          },
        },
      },
    });

    expect(categories.length).toBeGreaterThan(0);
  });

  it("queries all locations correctly", async () => {
    const divisions = await db.division.findMany({
      where: { active: true },
      include: {
        districts: {
          where: { active: true },
          include: {
            upazilas: {
              where: { active: true },
            },
          },
        },
      },
    });

    expect(divisions.length).toBe(8);
  });

  it("queries single division, district, and upazila correctly", async () => {
    const division = await db.division.findFirst({
      where: { slug: "rajshahi" },
      include: {
        districts: {
          where: { active: true },
        },
      },
    });
    expect(division).not.toBeNull();

    const district = await db.district.findFirst({
      where: {
        divisionId: division?.id,
        OR: [{ slug: "naogaon" }, { slug: "rajshahi-naogaon" }],
      },
      include: {
        upazilas: true,
      },
    });
    expect(district).not.toBeNull();

    const upazila = await db.upazila.findFirst({
      where: {
        districtId: district?.id,
        OR: [{ slug: "patnitala" }, { slug: "naogaon-patnitala" }],
      },
      include: {
        district: {
          include: { division: true },
        },
      },
    });
    expect(upazila).not.toBeNull();
  });

  it("queries all issue clusters correctly", async () => {
    const clusters = await db.issueCluster.findMany({
      where: { status: "active" },
      include: {
        _count: {
          select: {
            reports: { where: { moderationStatus: "approved" } },
          },
        },
      },
    });

    expect(clusters.length).toBeGreaterThanOrEqual(1);
  });
});
