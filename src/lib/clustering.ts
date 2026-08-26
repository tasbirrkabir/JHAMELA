// JHAMELA — Issue Clustering Engine
// Source: FEATURE 4 ISSUE CLUSTERING SPECIFICATION
// Groups fragmented individual reports into high-level recurring issue clusters.

import { db } from "@/lib/db";
import { computeJhamelaScore } from "@/lib/jhamela-score";
import type { IssueClusterDTO, ReportDTO } from "@/lib/types";

interface SeedClusterDefinition {
  slug: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  categorySlug: string;
  serviceId?: string;
  keywords: string[];
  tags: string[];
}

export const SEED_CLUSTERS: SeedClusterDefinition[] = [
  {
    slug: "passport-police-verification-dalal",
    titleBn: "পাসপোর্ট পুলিশ ভেরিফিকেশন ও মধ্যস্থতাকারী ফি",
    titleEn: "Passport Police Verification & Dalal Fees",
    summaryBn: "পাসপোর্ট আবেদনে পুলিশ ভেরিফিকেশনের সময় অতিরিক্ত টাকা দাবি এবং অফিসে দালালদের দৌরাত্ম্যের অভিজ্ঞতা।",
    summaryEn: "Reports of unofficial fee demands during police verification and broker involvement for passport services.",
    categorySlug: "passport",
    keywords: ["পাসপোর্ট", "ভেরিফিকেশন", "পুলিশ", "টাকা", "দালাল", "ঘুষ", "passport", "police", "verification"],
    tags: ["অতিরিক্ত খরচ", "হয়রানি", "দেরি"],
  },
  {
    slug: "courier-parcel-delivery-delay",
    titleBn: "কুরিয়ার পার্সেল ডেলিভারি বিলম্ব ও ট্র্যাকিং সমস্যা",
    titleEn: "Courier Parcel Delivery Delays & Tracking Issues",
    summaryBn: "কুরিয়ার সার্ভিসে নির্দিষ্ট সময়ে পণ্য না পৌঁছানো, কাস্টমার কেয়ারের অসহযোগিতা ও পার্সেল হারিয়ে যাওয়া।",
    summaryEn: "Long delivery delays, lack of customer support responses, and mishandled parcels across courier networks.",
    categorySlug: "consumer",
    keywords: ["কুরিয়ার", "পার্সেল", "ডেলিভারি", "বিলম্ব", "ট্র্যাকিং", "courier", "delivery", "parcel", "late"],
    tags: ["বিলম্ব", "যোগাযোগ সমস্যা", "প্রতারণা"],
  },
  {
    slug: "nid-correction-server-rejection",
    titleBn: "এনআইডি সংশোধন রিজেকশন ও সার্ভার জটিলতা",
    titleEn: "NID Correction Rejections & Server Downtime",
    summaryBn: "সঠিক কাগজপত্র থাকা সত্ত্বেও কোনো সুনির্দিষ্ট কারণ ছাড়া সংশোধন বাতিল এবং সার্ভার স্লো থাকার সমস্যা।",
    summaryEn: "Repeated rejection of NID correction applications despite valid supporting documents and server issues.",
    categorySlug: "nid",
    keywords: ["এনআইডি", "জাতীয় পরিচয়পত্র", "সংশোধন", "সার্ভার", "বাতিল", "nid", "correction", "server"],
    tags: ["একাধিক ভিজিট", "সার্ভার সমস্যা", "হয়রানি"],
  },
  {
    slug: "online-shopping-advance-scam",
    titleBn: "অনলাইন শপিং অগ্রিম পেমেন্ট ও পণ্য না দেওয়া",
    titleEn: "Online Shopping Advance Payment Fraud",
    summaryBn: "ফেসবুক পেজ বা ওয়েবসাইটে অগ্রিম টাকা নিয়ে পণ্য না পাঠানো এবং কাস্টমারকে ব্লক করার অভিজ্ঞতা।",
    summaryEn: "Pages taking advance payments, failing to deliver ordered items, and blocking communication.",
    categorySlug: "consumer",
    keywords: ["অনলাইন", "শপিং", "অগ্রিম", "টাকা", "প্রতারণা", "পেমেন্ট", "online", "fraud", "advance"],
    tags: ["প্রতারণা", "টাকা হারানো", "ভুয়া পেজ"],
  },
  {
    slug: "driving-license-biometric-token",
    titleBn: "বিআরটিএ ড্রাইভিং লাইসেন্স বায়োমেট্রিক ও কার্ড প্রিন্ট বিলম্ব",
    titleEn: "BRTA Driving License Biometric & Smart Card Delay",
    summaryBn: "পরীক্ষা পাসের পরও মাসের পর মাস স্মার্ট ড্রাইভিং কার্ড প্রিন্ট না হওয়া এবং দীর্ঘসূত্রিতা।",
    summaryEn: "Prolonged delays in smart driving license card printing and biometric token scheduling.",
    categorySlug: "brta",
    keywords: ["বিআরটিএ", "ড্রাইভিং", "লাইসেন্স", "বায়োমেট্রিক", "কার্ড", "brta", "license", "biometric"],
    tags: ["দীর্ঘসূত্রিতা", "দালাল নির্ভরতা", "একাধিক ভিজিট"],
  },
  {
    slug: "birth-certificate-correction-harassment",
    titleBn: "জন্ম নিবন্ধন সংশোধন ও নামের বানান সংশোধনে একাধিকবার যাতায়াত",
    titleEn: "Birth Registration Correction Multiple Office Visits",
    summaryBn: "জন্ম সনদে নামের বানান ঠিক করতে বারবার ইউনিয়ন পরিষদ বা কাউন্সিলর অফিসে ঘুরানো এবং অতিরিক্ত অর্থ দাবি।",
    summaryEn: "Excessive visits and fee demands for simple birth registration spelling corrections.",
    categorySlug: "birth_cert",
    keywords: ["জন্ম", "নিবন্ধন", "সনদ", "সংশোধন", "কাউন্সিলর", "ইউনিয়ন", "birth", "certificate"],
    tags: ["একাধিক ভিজিট", "হয়রানি", "অতিরিক্ত খরচ"],
  },
];

export const PRESEEDED_CLUSTERS = SEED_CLUSTERS;

/**
 * Initializes predefined seed issue clusters if they don't exist
 */
export async function ensureSeedClusters() {
  for (const item of SEED_CLUSTERS) {
    const existing = await db.issueCluster.findUnique({
      where: { slug: item.slug },
    });
    if (!existing) {
      await db.issueCluster.create({
        data: {
          slug: item.slug,
          titleBn: item.titleBn,
          titleEn: item.titleEn,
          summaryBn: item.summaryBn,
          summaryEn: item.summaryEn,
          categorySlug: item.categorySlug,
          keywords: JSON.stringify(item.keywords),
          tags: JSON.stringify(item.tags),
          severity: 6.5,
          jhamelaScore: 6.8,
          affectedCount: 1,
        },
      });
    }
  }
}

/**
 * Matches a new report against active issue clusters by text keywords and category
 */
export async function matchClusterForReport(
  text: string = "",
  serviceSlug: string = "",
  problemType: string = ""
): Promise<string | null> {
  const clusters = await db.issueCluster.findMany({
    where: { status: "active" },
  });

  const normalizedText = (text + " " + serviceSlug + " " + problemType).toLowerCase();

  let bestMatchId: string | null = null;
  let maxMatchScore = 0;

  for (const cluster of clusters) {
    let keywords: string[] = [];
    try {
      keywords = JSON.parse(cluster.keywords || "[]");
    } catch {
      keywords = [];
    }

    let matchCount = 0;
    for (const kw of keywords) {
      if (normalizedText.includes(kw.toLowerCase())) {
        matchCount++;
      }
    }

    if (matchCount >= 2 && matchCount > maxMatchScore) {
      maxMatchScore = matchCount;
      bestMatchId = cluster.id;
    }
  }

  return bestMatchId;
}

/**
 * Recalculates stats, affected counts, and Jhamela Score for an issue cluster
 */
export async function recalculateCluster(clusterId: string) {
  const cluster = await db.issueCluster.findUnique({
    where: { id: clusterId },
    include: {
      reports: {
        where: { moderationStatus: "approved" },
        select: {
          hassleRating: true,
          totalCost: true,
          extraCost: true,
          intermediaryStatus: true,
          intermediaryFee: true,
          timeTakenDays: true,
          visitCount: true,
          problemType: true,
          submittedAt: true,
        },
      },
      confirmations: {
        select: { reactionType: true },
      },
    },
  });

  if (!cluster) return;

  const totalConfirmations = cluster.confirmations.length;
  const totalReports = cluster.reports.length;
  const totalAffected = Math.max(1, totalReports + totalConfirmations);

  const scoreResult = computeJhamelaScore(cluster.reports, totalConfirmations);

  await db.issueCluster.update({
    where: { id: clusterId },
    data: {
      affectedCount: totalAffected,
      jhamelaScore: scoreResult.score ?? 5.0,
      severity: Math.min(10.0, Math.max(1.0, scoreResult.score ?? 5.0)),
      updatedAt: new Date(),
    },
  });
}
