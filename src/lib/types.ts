// JHAMELA - shared types (aligns with DATA_MODEL.md)
// These mirror the Prisma models but are the safe, public-facing shapes.

export type ModerationStatus = "pending" | "approved" | "rejected" | "hidden" | "needs_review";
export type IntermediaryStatus = "yes" | "no" | "assisted_by_known_person" | "prefer_not_to_say";
export type SelfServicePossible = "yes" | "no" | "unsure";
export type SufficiencyState = "insufficient" | "emerging" | "meaningful";

export type ProblemType = "money" | "harassment" | "fraud" | "other";
export type ApproxDate = "today" | "this_week" | "this_month" | "earlier";
export type SameExperienceReaction = "same_as_reported" | "similar_experience" | "different_experience";

export type ReportType = "service" | "extortion";
export type ExtortionCategory = "coercive_demand" | "threat_demand" | "recurring_extortion" | "other_extortion";
export type UpdateType = "resolved" | "additional_visit" | "new_info" | "status_change";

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
  jhamelaScore?: number | null;
  guide?: ServiceGuideDTO | null;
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

export interface ReportUpdateDTO {
  id: string;
  reportId: string;
  updateType: UpdateType | string;
  updateText: string;
  additionalCost?: number | null;
  additionalDays?: number | null;
  submittedAt?: string; // ISO
  createdAt: string; // ISO
}

export interface ServiceGuideDTO {
  id: string;
  serviceId: string;
  titleBn?: string | null;
  titleEn?: string | null;
  summaryBn?: string | null;
  summaryEn?: string | null;
  requiredDocs?: string[];
  requiredDocsBn?: string[];
  requiredDocsEn?: string[];
  steps?: string[];
  officialProcessBn?: string[];
  officialProcessEn?: string[];
  pitfalls?: string[];
  proTips?: string[];
  officialFee?: number | null;
  officialFeeBdt?: number | null;
  officialDays?: number | null;
  officialFeeNotesBn?: string | null;
  officialFeeNotesEn?: string | null;
  officeLocationsBn?: string | null;
  officeLocationsEn?: string | null;
  officialUrl?: string | null;
  sourceCitationBn?: string | null;
  sourceCitationEn?: string | null;
  lastCheckedAt?: string; // ISO
  lastVerifiedAt?: string;
  isVerified?: boolean;
}

export interface HelpfulnessStatsDTO {
  targetType: string;
  targetId: string;
  helpfulCount: number;
  notHelpfulCount: number;
  totalVotes: number;
  userVoted?: "helpful" | "not_helpful" | null;
}

export interface ReportDTO {
  id: string;
  reportType?: ReportType | string;
  extortionCategory?: ExtortionCategory | string | null;
  amountDemanded?: number | null;
  amountPaid?: number | null;
  incidentDate?: string | null;
  serviceId?: string | null;
  serviceSlug?: string | null;
  serviceText?: string | null;
  serviceNameBn: string;
  serviceNameEn: string;
  categorySlug?: string | null;
  locationId?: string | null;
  locationText?: string | null;
  locationLabelBn: string;
  locationLabelEn: string;
  problemType?: ProblemType | string | null;
  approxDate?: ApproxDate | string | null;
  clusterId?: string | null;
  clusterSlug?: string | null;
  clusterTitleBn?: string | null;
  clusterTitleEn?: string | null;
  totalCost: number | null;
  extraCost: number | null;
  timeTakenDays: number | null;
  visitCount: number | null;
  intermediaryStatus: IntermediaryStatus | string;
  intermediaryFee: number | null;
  hassleRating: number;
  experienceText: string | null;
  userLink?: string | null;
  evidenceAttached: boolean;
  evidenceObjectKey?: string | null;
  sameExperienceCount: number;
  updates?: ReportUpdateDTO[];
  reactions?: {
    sameAsReported: number;
    similarExperience: number;
    differentExperience: number;
  };
  submittedAt: string; // ISO
}

export interface SameExperienceDTO {
  id: string;
  reportId: string;
  clusterId?: string | null;
  reactionType: SameExperienceReaction;
  shortText?: string | null;
  locationText?: string | null;
  approxDate?: string | null;
  createdAt: string;
}

export interface IssueClusterDTO {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  summaryBn?: string | null;
  summaryEn?: string | null;
  categorySlug?: string | null;
  categoryNameBn?: string | null;
  serviceId?: string | null;
  serviceNameBn?: string | null;
  divisionId?: string | null;
  districtId?: string | null;
  locationLabelBn?: string | null;
  affectedCount: number;
  severity: number; // 1..10
  jhamelaScore: number; // 0..10
  status: "active" | "resolved" | "archived" | string;
  keywords: string[];
  tags: string[];
  recentGrowthRate?: number; // e.g. +32 this week
  recentReports?: ReportDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface JhamelaScoreDTO {
  score: number | null; // 0..10 or null if insufficient
  level: "low" | "medium" | "high" | "not_enough_data";
  labelBn: string;
  labelEn: string;
  confidence: SufficiencyState;
  reportCount: number;
  confirmationCount: number;
  topFactors: {
    factor: string;
    factorBn: string;
    weight: number;
  }[];
  disclaimer: string;
}

export interface WeeklyReportDTO {
  weekNumber: number;
  year: number;
  dateRangeBn: string;
  dateRangeEn: string;
  totalNewReports: number;
  totalConfirmations: number;
  activeDistrictsCount: number;
  hasEnoughData: boolean; // true when totalNewReports >= 3
  isPreliminary: boolean; // true when 1 <= totalNewReports < 3
  dataSufficiency: "insufficient" | "preliminary" | "sufficient";
  mostReportedProblem: {
    problemType: string;
    titleBn: string;
    titleEn: string;
    count: number;
    changePct?: number | null;
  } | null;
  mostReportedCategory: {
    categorySlug: string;
    nameBn: string;
    nameEn: string;
    count: number;
  } | null;
  mostReportedDistrict: {
    districtId: string;
    districtSlug: string;
    nameBn: string;
    nameEn: string;
    count: number;
    jhamelaScore: number | null;
    isLowConfidence?: boolean;
    confidenceNoteBn?: string;
    confidenceNoteEn?: string;
  } | null;
  fastestGrowingIssue: {
    clusterSlug: string;
    titleBn: string;
    titleEn: string;
    growthThisWeek: number;
    categoryBn: string;
  } | null;
  highestScoreService: {
    serviceSlug: string;
    nameBn: string;
    nameEn: string;
    score: number;
    reportCount: number;
    isLowConfidence?: boolean;
    confidenceNoteBn?: string;
    confidenceNoteEn?: string;
  } | null;
  mostImprovedDistrict?: {
    districtSlug: string;
    nameBn: string;
    nameEn: string;
    scoreImprovement: number;
  } | null;
  topIssueClusters: IssueClusterDTO[];
}

export interface MapLocationSummaryDTO {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  divisionId?: string;
  divisionNameBn?: string;
  reportCount: number;
  confirmationCount: number;
  jhamelaScore: number | null;
  hassleLevel: "low" | "medium" | "high" | "not_enough_data";
  mostCommonIssueBn: string | null;
  trendingIssueBn: string | null;
  changeVsLastPeriodPct: number | null;
  activeClustersCount: number;
}

export interface MapSummaryDTO {
  timePeriod: "all" | "30d" | "7d";
  totalNationalReports: number;
  nationalJhamelaScore: number;
  divisions: MapLocationSummaryDTO[];
  districts: MapLocationSummaryDTO[];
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
  jhamelaScore?: number | null;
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
  jhamelaScore: JhamelaScoreDTO;
  clusters: IssueClusterDTO[];
  sufficiencyState: SufficiencyState;
  lastUpdated: string | null;
}

export interface SearchHitDTO {
  service: ServiceDTO;
  reportCount: number;
  sufficiencyState: SufficiencyState;
  medianCost: number | null;
  intermediaryRate: number | null;
  jhamelaScore?: number | null;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}

export interface ReportSubmission {
  serviceType?: "canonical" | "other";
  serviceId?: string;
  serviceText?: string;
  locationType?: "canonical" | "other";
  divisionId?: string;
  districtId?: string;
  upazilaId?: string;
  locationText?: string;
  // 5-step problem categorization
  problemType?: ProblemType | string;
  approxDate?: ApproxDate | string;
  totalCost?: number | null;
  extraCost?: number | null;
  timeTakenDays?: number | null;
  visitCount?: number | null;
  intermediaryStatus?: IntermediaryStatus;
  intermediaryFee?: number | null;
  intermediaryReason?: string | null;
  selfServicePossible?: SelfServicePossible | null;
  hassleRating?: number;
  experienceText?: string | null;
  evidenceAttached?: boolean;
  // anti-abuse
  botToken?: string;
  honeypot?: string;
  idempotencyKey?: string;
}

export interface ReportSubmitResult {
  id: string;
  status: ModerationStatus;
  message: string;
  cluster?: {
    id: string;
    slug: string;
    titleBn: string;
  } | null;
}
