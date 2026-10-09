// JHAMELA — shared Zod validation schemas (AGENTS.md §6, §12: shared validation schemas)
// Used by both client and server to avoid duplicating business logic.

import { z } from "zod";

export const INTERMEDIARY_STATUSES = [
  "yes",
  "no",
  "assisted_by_known_person",
  "prefer_not_to_say",
] as const;

export const SELF_SERVICE_OPTIONS = ["yes", "no", "unsure"] as const;

export const MODERATION_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "hidden",
  "needs_review",
] as const;

export const SUFFICIENCY_STATES = [
  "insufficient",
  "emerging",
  "meaningful",
] as const;

// Monetary / time bounds (DATA_MODEL.md §5 invariants)
export const MAX_COST_BDT = 10_000_000; // 1 crore — generous upper sanity bound
export const MAX_TIME_DAYS = 3650; // ~10 years
export const MAX_VISITS = 500;
export const MAX_EXPERIENCE_LEN = 2000;
export const MAX_REASON_LEN = 500;

export const intermediaryStatusSchema = z.enum(INTERMEDIARY_STATUSES);
export const selfServiceSchema = z.enum(SELF_SERVICE_OPTIONS);
export const moderationStatusSchema = z.enum(MODERATION_STATUSES);
export const sufficiencySchema = z.enum(SUFFICIENCY_STATES);

export const EXTORTION_CATEGORIES = [
  "bribe_demand",
  "transport_extortion",
  "tender_syndicate",
  "political_coercion",
  "local_muscle_threat",
  "police_harassment",
  "coercive_demand",
  "threat_demand",
  "recurring_extortion",
  "other_extortion",
  "other",
] as const;

export const UPDATE_TYPES = [
  "resolved",
  "cost_increase",
  "harassment",
  "additional_visit",
  "new_info",
  "status_change",
  "note",
] as const;

export const extortionCategorySchema = z.enum(EXTORTION_CATEGORIES);
export const updateTypeSchema = z.enum(UPDATE_TYPES);

export const reportSubmissionSchema = z.object({
  // Report Type (Feature 2: Dedicated Extortion Pathway vs Regular Service Report)
  reportType: z.enum(["service", "extortion"]).default("service"),
  extortionCategory: extortionCategorySchema.nullable().optional(),
  amountDemanded: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  amountPaid: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  incidentDate: z.string().trim().max(100).nullable().optional(),

  // Service selection — either canonical (serviceId) OR manual "other" (serviceText)
  serviceId: z.string().min(1).nullable().optional(),
  serviceType: z.enum(["canonical", "other"]).default("canonical"),
  serviceText: z.string().trim().min(2).max(120).nullable().optional(),

  // Location selection — either canonical (upazilaId/districtId/divisionId) OR manual "other" (locationText)
  locationId: z.string().min(1).nullable().optional(), // legacy flat
  divisionId: z.string().min(1).nullable().optional(),
  districtId: z.string().min(1).nullable().optional(),
  upazilaId: z.string().min(1).nullable().optional(),
  locationType: z.enum(["canonical", "other"]).default("canonical"),
  locationText: z.string().trim().min(2).max(120).nullable().optional(),

  totalCost: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  extraCost: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  timeTakenDays: z.number().int().nonnegative().max(MAX_TIME_DAYS).nullable().optional(),
  visitCount: z.number().int().nonnegative().max(MAX_VISITS).nullable().optional(),

  intermediaryStatus: intermediaryStatusSchema.optional().default("no"),
  intermediaryFee: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  intermediaryReason: z.string().trim().max(MAX_REASON_LEN).nullable().optional(),
  selfServicePossible: selfServiceSchema.nullable().optional(),

  // 5-step problem categorization
  problemType: z.string().nullable().optional(),
  approxDate: z.string().nullable().optional(),

  hassleRating: z.number().int().min(1).max(5).default(3),

  experienceText: z.string().trim().max(MAX_EXPERIENCE_LEN).nullable().optional(),

  // Optional user-submitted link — 100% optional, never required, never inherited from service metadata.
  // Only http/https schemes allowed — rejects javascript:, data:, vbscript:, file:, etc. (XSS prevention)
  userLink: z.string().trim().max(500).url().nullable().optional()
    .refine(
      (url) => url === null || url === undefined || /^https?:\/\//i.test(url),
      { message: "Only http/https URLs are allowed" }
    ),

  // Evidence file ID (from Telegram Media Vault)
  evidenceObjectKey: z.string().trim().max(255).nullable().optional(),
  evidenceAttached: z.boolean().optional().default(false),

  // anti-abuse
  botToken: z.string().min(1, "Bot verification missing"),
  honeypot: z.string().max(0, "Spam detected").optional().default(""),
  idempotencyKey: z.string().min(8).max(64).optional().default(() => `jh_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`),
})
// A canonical service report requires serviceId or serviceText, but extortion reports don't require service
.refine(
  (d) => d.reportType === "extortion" || (d.serviceType === "canonical" && d.serviceId) || (d.serviceType === "other" && d.serviceText && d.serviceText.trim().length >= 2),
  { message: "Select a service or enter one manually.", path: ["serviceId"] }
)
// Location is required for both service and extortion reports
.refine(
  (d) => (d.locationType === "canonical" && (d.upazilaId || d.districtId || d.divisionId || d.locationId)) || (d.locationType === "other" && d.locationText && d.locationText.trim().length >= 2),
  { message: "Select a location or enter one manually.", path: ["locationId"] }
)
// Intermediary fee only meaningful when intermediary used
.refine(
  (d) => d.intermediaryFee == null || d.intermediaryStatus === "yes",
  { message: "intermediaryFee requires intermediaryStatus = yes", path: ["intermediaryFee"] }
)
// selfServicePossible only meaningful when intermediary used
.refine(
  (d) => d.selfServicePossible == null || d.intermediaryStatus === "yes",
  { message: "selfServicePossible requires intermediaryStatus = yes", path: ["selfServicePossible"] }
)
// intermediaryReason only meaningful when intermediary used
.refine(
  (d) => !d.intermediaryReason || d.intermediaryStatus === "yes",
  { message: "intermediaryReason requires intermediaryStatus = yes", path: ["intermediaryReason"] }
);

export const reportUpdateSubmissionSchema = z.object({
  updateType: updateTypeSchema.default("new_info"),
  updateText: z.string().trim().min(5, "আপডেটের বিবরণ কমপক্ষে ৫ অক্ষর হতে হবে").max(1000, "আপডেটের বিবরণ ১০০০ অক্ষরের কম হতে হবে"),
  additionalCost: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  additionalDays: z.number().int().nonnegative().max(MAX_TIME_DAYS).nullable().optional(),
  botToken: z.string().min(1, "Bot verification missing"),
  honeypot: z.string().max(0, "Spam detected").optional().default(""),
});

export const helpfulnessVoteSchema = z.object({
  targetType: z.enum(["report", "guide"]),
  targetId: z.string().trim().min(1),
  isHelpful: z.boolean(),
});

export type ReportSubmissionInput = z.infer<typeof reportSubmissionSchema>;

// ---------------------------------------------------------------------------
// Search query schema
// ---------------------------------------------------------------------------
export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(100),
  locale: z.enum(["bn", "en"]).optional(),
  location: z.string().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

// ---------------------------------------------------------------------------
// Admin moderation action schema
// ---------------------------------------------------------------------------
export const moderationActionSchema = z.object({
  action: z.enum(["approve", "reject", "hide", "needs_review"]),
  reasonCode: z.string().max(80).optional(),
  note: z.string().max(500).optional(),
});
