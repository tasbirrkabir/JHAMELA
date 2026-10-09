import { describe, it, expect } from "bun:test";
import {
  reportSubmissionSchema,
  reportUpdateSubmissionSchema,
  helpfulnessVoteSchema,
  extortionCategorySchema,
  updateTypeSchema,
} from "@/lib/validation";
import { toReportDTO } from "@/lib/server-utils";

describe("Consolidated 8 Features Test Suite", () => {
  // Feature 1 & 6: Report DTO with Reality Card / Receipt / Share data
  it("Feature 1 & 6: toReportDTO generates clean DTO with shareable details and extortion fields", () => {
    const rawReport: any = {
      id: "cmt7lf9gh0001l404mpxsh43j",
      serviceId: "srv_driving_licence_new",
      locationId: "loc_patnitala",
      upazilaId: "upa_patnitala",
      clusterId: "cl_intermediary_dependency",
      serviceType: "canonical",
      serviceText: null,
      locationType: "canonical",
      locationText: null,
      problemType: "money",
      approxDate: "this_week",
      totalCost: 9500,
      timeTakenDays: 45,
      visitCount: 4,
      intermediaryStatus: "yes",
      hassleRating: 5,
      extraCost: 4500,
      intermediaryFee: 3000,
      intermediaryReason: "agent_demanded",
      selfServicePossible: false,
      experienceText: "দালাল ছাড়া ফাইল নড়ে না। অতিরিক্ত ৪,৫০০ টাকা দিতে হয়েছে।",
      userLink: null,
      evidenceAttached: false,
      evidenceObjectKey: null,
      sameExperienceCount: 12,
      moderationStatus: "approved",
      riskScore: 0.1,
      riskFlags: [],
      reportType: "service",
      extortionCategory: null,
      amountDemanded: null,
      amountPaid: null,
      incidentDate: null,
      submittedAt: new Date("2026-08-20T10:00:00Z"),
      moderatedAt: new Date("2026-08-20T11:00:00Z"),
      createdAt: new Date("2026-08-20T10:00:00Z"),
      updatedAt: new Date("2026-08-20T11:00:00Z"),
      service: {
        id: "srv_driving_licence_new",
        slug: "driving-licence-new",
        nameBn: "নতুন ড্রাইভিং লাইসেন্স",
        nameEn: "New Driving Licence",
        category: {
          slug: "driving-licence",
          nameBn: "ড্রাইভিং লাইসেন্স",
        },
      },
      upazila: {
        id: "upa_patnitala",
        slug: "patnitala",
        nameBn: "পত্নীতলা",
        nameEn: "Patnitala",
        district: {
          id: "dist_naogaon",
          slug: "naogaon",
          nameBn: "নওগাঁ",
          nameEn: "Naogaon",
          division: {
            id: "div_rajshahi",
            slug: "rajshahi",
            nameBn: "রাজশাহী",
            nameEn: "Rajshahi",
          },
        },
      },
      updates: [
        {
          id: "up_1",
          reportId: "cmt7lf9gh0001l404mpxsh43j",
          updateType: "resolved",
          updateText: "অবশেষে লাইসেন্স কার্ড হাতে পেয়েছি।",
          additionalCost: 0,
          additionalDays: 10,
          moderationStatus: "approved",
          submittedAt: new Date("2026-08-30T10:00:00Z"),
        },
      ],
    };

    const dto = toReportDTO(rawReport);
    expect(dto.id).toBe("cmt7lf9gh0001l404mpxsh43j");
    expect(dto.serviceSlug).toBe("driving-licence-new");
    expect(dto.serviceNameBn).toBe("নতুন ড্রাইভিং লাইসেন্স");
    expect(dto.locationLabelBn).toContain("নওগাঁ");
    expect(dto.totalCost).toBe(9500);
    expect(dto.updates?.length).toBe(1);
    expect(dto.updates?.[0].updateType).toBe("resolved");
  });

  // Feature 2: Dedicated Extortion Reporting Validation
  it("Feature 2: extortionCategorySchema validates extortion categories", () => {
    expect(extortionCategorySchema.safeParse("bribe_demand").success).toBe(true);
    expect(extortionCategorySchema.safeParse("transport_extortion").success).toBe(true);
    expect(extortionCategorySchema.safeParse("tender_syndicate").success).toBe(true);
    expect(extortionCategorySchema.safeParse("political_coercion").success).toBe(true);
    expect(extortionCategorySchema.safeParse("local_muscle_threat").success).toBe(true);
    expect(extortionCategorySchema.safeParse("police_harassment").success).toBe(true);
    expect(extortionCategorySchema.safeParse("other").success).toBe(true);
    expect(extortionCategorySchema.safeParse("invalid_category").success).toBe(false);
  });

  it("Feature 2: reportSubmissionSchema validates extortion report payload with demand amounts", () => {
    const validExtortionPayload = {
      reportType: "extortion",
      extortionCategory: "transport_extortion",
      divisionId: "div_dhaka",
      districtId: "dist_dhaka",
      problemType: "money",
      approxDate: "today",
      amountDemanded: 5000,
      amountPaid: 2000,
      experienceText: "বাস টার্মিনালে অবৈধভাবে চাঁদা দাবি করা হয়েছে।",
      botToken: "valid_pow_token_string",
    };

    const parsed = reportSubmissionSchema.safeParse(validExtortionPayload);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.reportType).toBe("extortion");
      expect(parsed.data.extortionCategory).toBe("transport_extortion");
      expect(parsed.data.amountDemanded).toBe(5000);
      expect(parsed.data.amountPaid).toBe(2000);
    }
  });

  // Feature 7: Helpfulness Vote Validation
  it("Feature 7: helpfulnessVoteSchema validates feedback votes", () => {
    const validReportVote = {
      targetType: "report",
      targetId: "cmt7lf9gh0001l404mpxsh43j",
      isHelpful: true,
    };
    const validGuideVote = {
      targetType: "guide",
      targetId: "guide_driving_licence_new",
      isHelpful: false,
    };

    expect(helpfulnessVoteSchema.safeParse(validReportVote).success).toBe(true);
    expect(helpfulnessVoteSchema.safeParse(validGuideVote).success).toBe(true);

    const invalidVote = {
      targetType: "unknown_target",
      targetId: "123",
      isHelpful: "yes",
    };
    expect(helpfulnessVoteSchema.safeParse(invalidVote).success).toBe(false);
  });

  // Feature 8: Add an Update Validation
  it("Feature 8: reportUpdateSubmissionSchema validates chronological updates", () => {
    const validUpdate = {
      reportId: "cmt7lf9gh0001l404mpxsh43j",
      updateType: "resolved",
      updateText: "অবশেষে গতকাল কাজটি কোনো অতিরিক্ত টাকা ছাড়াই সম্পন্ন করতে পেরেছি।",
      additionalCost: 500,
      additionalDays: 7,
      botToken: "test_bot_token_valid",
    };

    const parsed = reportUpdateSubmissionSchema.safeParse(validUpdate);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.updateType).toBe("resolved");
      expect(parsed.data.additionalCost).toBe(500);
      expect(parsed.data.additionalDays).toBe(7);
    }

    const invalidUpdateShortText = {
      reportId: "cmt7lf9gh0001l404mpxsh43j",
      updateType: "note",
      updateText: "done", // Too short (min 5 chars)
      botToken: "token",
    };
    expect(reportUpdateSubmissionSchema.safeParse(invalidUpdateShortText).success).toBe(false);
  });

  it("Feature 8: updateTypeSchema covers all required update lifecycles", () => {
    expect(updateTypeSchema.safeParse("resolved").success).toBe(true);
    expect(updateTypeSchema.safeParse("cost_increase").success).toBe(true);
    expect(updateTypeSchema.safeParse("harassment").success).toBe(true);
    expect(updateTypeSchema.safeParse("status_change").success).toBe(true);
    expect(updateTypeSchema.safeParse("note").success).toBe(true);
  });
});
