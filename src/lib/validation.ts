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

export const reportSubmissionSchema = z.object({
  // Service selection — either canonical (serviceId) OR manual "other" (serviceText)
  serviceId: z.string().min(1).nullable().optional(),
  serviceType: z.enum(["canonical", "other"]).default("canonical"),
  serviceText: z.string().trim().min(2).max(120).nullable().optional(),

  // Location selection — either canonical (upazilaId via hierarchy) OR manual "other" (locationText)
  locationId: z.string().min(1).nullable().optional(), // legacy flat
  upazilaId: z.string().min(1).nullable().optional(),
  locationType: z.enum(["canonical", "other"]).default("canonical"),
  locationText: z.string().trim().min(2).max(120).nullable().optional(),

  totalCost: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  extraCost: z.number().int().nonnegative().max(MAX_COST_BDT).nullable().optional(),
  timeTakenDays: z.number().int().nonnegative().max(MAX_TIME_DAYS).nullable().optional(),
  visitCount: z.number().int().nonnegative().max(MAX_VISITS).nullable().optional(),

  intermediaryStatus: intermediaryStatusSchema,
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
  idempotencyKey: z.string().min(8).max(64),
})
// A canonical service requires serviceId; an "other" service requires serviceText
.refine(
  (d) => (d.serviceType === "canonical" && d.serviceId) || (d.serviceType === "other" && d.serviceText && d.serviceText.trim().length >= 2),
  { message: "Select a service or enter one manually.", path: ["serviceId"] }
)
// Same for location — accepts either legacy locationId or new upazilaId
.refine(
  (d) => (d.locationType === "canonical" && (d.upazilaId || d.locationId)) || (d.locationType === "other" && d.locationText && d.locationText.trim().length >= 2),
  { message: "Select a location or enter one manually.", path: ["upazilaId"] }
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
