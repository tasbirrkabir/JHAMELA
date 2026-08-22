// JHAMELA — shared types (aligns with DATA_MODEL.md)
// These mirror the Prisma models but are the safe, public-facing shapes.

export type ModerationStatus = "pending" | "approved" | "rejected" | "hidden" | "needs_review";
export type IntermediaryStatus = "yes" | "no" | "assisted_by_known_person" | "prefer_not_to_say";
export type SelfServicePossible = "yes" | "no" | "unsure";
export type SufficiencyState = "insufficient" | "emerging" | "meaningful";

export interface CategoryDTO {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
}

export interface ServiceDTO {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  categorySlug?: string;
  categoryNameBn?: string;
  categoryNameEn?: string;
  descriptionBn?: string | null;
  descriptionEn?: string | null;
  officialInfoUrl?: string | null;
  reportCount?: number;
}

export interface LocationDTO {
  id: string;
  slug: string;
  division: string;
  divisionBn: string;
  district: string;
  districtBn: string;
  cityArea?: string | null;
  labelBn: string; // composed label
  labelEn: string;
}

export interface ReportDTO {
  id: string;
  serviceId: string;
  serviceSlug: string;
  serviceNameBn: string;
  serviceNameEn: string;
  locationId: string;
  locationLabelBn: string;
  locationLabelEn: string;
  totalCost: number | null;
  extraCost: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
  intermediaryStatus: IntermediaryStatus;
  intermediaryFee: number | null;
  hassleRating: number;
  experienceText: string | null;
  evidenceAttached: boolean;
  submittedAt: string; // ISO
}

export interface AggregateDTO {
  serviceId: string;
  serviceSlug: string;
  serviceNameBn: string;
  serviceNameEn: string;
  locationId: string | null;
  locationSlug: string | null;
  locationLabelBn: string | null;
  locationLabelEn: string | null;
  reportCount: number;
  medianTotalCost: number | null;
  medianExtraCost: number | null;
  medianTimeDays: number | null;
  medianVisitCount: number | null;
  intermediaryRate: number | null; // 0..1
  selfServiceRate: number | null; // 0..1
  medianHassleRating: number | null;
  sufficiencyState: SufficiencyState;
  calculatedAt: string | null;
}

export interface ServiceIntelligenceDTO {
  service: ServiceDTO;
  aggregates: {
    overall: AggregateDTO | null;
    byLocation: AggregateDTO[];
  };
  reports: ReportDTO[];
  sufficiencyState: SufficiencyState;
  lastUpdated: string | null;
}

export interface SearchHitDTO {
  service: ServiceDTO;
  reportCount: number;
  sufficiencyState: SufficiencyState;
  medianCost: number | null;
  intermediaryRate: number | null;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export interface ReportSubmission {
  serviceId: string;
  locationId: string;
  totalCost: number | null;
  extraCost: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
  intermediaryStatus: IntermediaryStatus;
  intermediaryFee: number | null;
  intermediaryReason: string | null;
  selfServicePossible: SelfServicePossible | null;
  hassleRating: number;
  experienceText: string | null;
  // anti-abuse
  botToken: string;        // proof-of-work token
  honeypot: string;        // must be empty
  idempotencyKey: string;
}

export interface ReportSubmitResult {
  id: string;
  status: ModerationStatus;
  message: string;
}
