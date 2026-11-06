// JHAMELA - GEO metadata for the homepage and service pages
// Provides per-page title, description, canonical, OG, and structured data.
// All content is truthful - no fake statistics, no keyword stuffing.

import type { Metadata } from "next";
import { db } from "@/lib/db";
import { sufficiencyFromCount } from "@/lib/aggregation";
import { getHomepageSchemas, getServiceSchemas } from "@/lib/structured-data";

const BASE_URL = "https://jhamela.local";

// Homepage metadata
export function getHomepageMetadata(): Metadata {
  return {
    metadataBase: new URL(BASE_URL),
    title: {
      default: "ঝামেলা - ঝামেলা জেনে নিন। | JHAMELA",
      template: "%s | ঝামেলা JHAMELA",
    },
    description:
      "ঝামেলা একটি বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম। কোনো কাজ করতে যাওয়ার আগে খরচ, সময়, ভিজিট ও মধ্যস্থতাকারী নির্ভরতা জেনে নিন। Anonymous community-experience intelligence for Bangladesh public services.",
    keywords: [
      "ঝামেলা", "JHAMELA", "Bangladesh", "passport", "NID", "birth certificate",
      "পাসপোর্ট", "জাতীয় পরিচয়পত্র", "জন্ম নিবন্ধন", "anonymous experience", "dalal", "public service",
    ],
    authors: [{ name: "JHAMELA" }],
    alternates: {
      canonical: `${BASE_URL}/`,
      languages: { "bn-BD": `${BASE_URL}/`, "en-US": `${BASE_URL}/` },
    },
    openGraph: {
      title: "ঝামেলা - ঝামেলা জেনে নিন।",
      description: "বাংলাদেশের জন্য বেনামি গণঅভিজ্ঞতা ভিত্তিক তথ্য প্ল্যাটফর্ম। কমিউনিটি-রিপোর্টেড খরচ, সময়, ও বাস্তব অভিজ্ঞতা।",
      type: "website",
      locale: "bn_BD",
      alternateLocale: "en_US",
      siteName: "JHAMELA",
      url: `${BASE_URL}/`,
      images: [{ url: "/brand/og-default.svg", width: 1200, height: 630, alt: "ঝামেলা - JHAMELA" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "ঝামেলা - JHAMELA",
      description: "Know the hassle before you go. Anonymous public-experience intelligence for Bangladesh.",
      images: ["/brand/og-default.svg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

// Service page metadata - uses REAL approved report count + sufficiency
export async function getServiceMetadata(serviceSlug: string): Promise<Metadata | null> {
  const service = await db.service.findUnique({
    where: { slug: serviceSlug },
    select: { id: true, slug: true, nameBn: true, nameEn: true, descriptionBn: true, descriptionEn: true, officialInfoUrl: true },
  });
  if (!service) return null;

  const reportCount = await db.report.count({
    where: { serviceId: service.id, moderationStatus: "approved" },
  });

  const sufficiency = sufficiencyFromCount(reportCount);
  const nameBn = service.nameBn;
  const nameEn = service.nameEn;

  // Build description based on real data availability
  let descBn = `${nameBn} নিয়ে কমিউনিটি-রিপোর্টেড অভিজ্ঞতা`;
  let descEn = `Community-reported experiences with ${nameEn}`;
  if (reportCount > 0) {
    descBn += ` - ${reportCount}টি অনুমোদিত রিপোর্ট (${sufficiency === "meaningful" ? "যথেষ্ট তথ্য" : sufficiency === "emerging" ? "তথ্য জমছে" : "তথ্য অপ্রতুল"})`;
    descEn += ` - ${reportCount} approved report(s) (${sufficiency})`;
  } else {
    descBn += ` - এখনও কোনো অভিজ্ঞতা জমেনি`;
    descEn += ` - no reports yet`;
  }

  return {
    title: `${nameBn} - বাস্তব অভিজ্ঞতা ও কমিউনিটি তথ্য`,
    description: `${descBn}. ${descEn}.`,
    alternates: {
      canonical: `${BASE_URL}/services/${encodeURIComponent(service.slug)}`,
    },
    openGraph: {
      title: `${nameBn} - JHAMELA`,
      description: descBn,
      type: "website",
      locale: "bn_BD",
      url: `${BASE_URL}/services/${encodeURIComponent(service.slug)}`,
    },
    robots: {
      index: reportCount > 0, // only index if there's real data
      follow: true,
    },
  };
}

// Get JSON-LD structured data for the homepage
export function getHomepageJsonLd() {
  return getHomepageSchemas();
}

// Get JSON-LD structured data for a service page (with real data)
export async function getServiceJsonLd(serviceSlug: string) {
  const service = await db.service.findUnique({
    where: { slug: serviceSlug },
    select: { id: true, slug: true, nameBn: true, nameEn: true },
  });
  if (!service) return [];

  const reportCount = await db.report.count({
    where: { serviceId: service.id, moderationStatus: "approved" },
  });
  const sufficiency = sufficiencyFromCount(reportCount);

  return getServiceSchemas(service.slug, service.nameEn, reportCount, sufficiency);
}
