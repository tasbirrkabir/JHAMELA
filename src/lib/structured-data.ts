// JHAMELA — Structured data (JSON-LD) for GEO
// Provides machine-readable entity definitions for AI systems and search engines.
// All data is truthful — no fake statistics, no invented counts.

export interface OrganizationSchema {
  "@context": string;
  "@type": string;
  name: string;
  alternateName: string;
  description: string;
  url: string;
  logo: string;
  areaServed: string;
  knowsLanguage: string[];
}

export interface WebsiteSchema {
  "@context": string;
  "@type": string;
  name: string;
  alternateName: string;
  url: string;
  description: string;
  inLanguage: string;
  publisher: OrganizationSchema;
}

export interface DatasetSchema {
  "@context": string;
  "@type": string;
  name: string;
  description: string;
  creator: OrganizationSchema;
  keywords: string[];
  spatialCoverage: string;
  variableMeasured: string[];
  license: string;
  isAccessibleForFree: boolean;
}

const BASE_URL = "https://jhamela.local";

const organization: OrganizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "JHAMELA",
  alternateName: "ঝামেলা",
  description:
    "JHAMELA is an anonymous community experience platform for Bangladesh that collects and presents moderated, anonymized reports about how public and government services are experienced in practice.",
  url: BASE_URL,
  logo: `${BASE_URL}/brand/jhamela-mark.svg`,
  areaServed: "Bangladesh",
  knowsLanguage: ["bn", "en"],
};

const website: WebsiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ঝামেলা — JHAMELA",
  alternateName: "JHAMELA",
  url: BASE_URL,
  description:
    "Anonymous community-experience intelligence for Bangladesh public services. Know the hassle before you go.",
  inLanguage: "bn",
  publisher: organization,
};

const dataset: DatasetSchema = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "JHAMELA Community Public Service Experience Data",
  description:
    "An anonymized and moderated collection of community-reported experiences involving public and government services in Bangladesh. Includes reported costs, completion times, visit counts, hassle levels, and intermediary involvement reports.",
  creator: organization,
  keywords: [
    "Bangladesh",
    "public services",
    "community experience",
    "anonymous reporting",
    "government service",
    "passport",
    "NID",
    "birth certificate",
    "driving licence",
    "trade licence",
    "land services",
    "dalal",
    "intermediary",
  ],
  spatialCoverage: "Bangladesh",
  variableMeasured: [
    "reported cost (BDT)",
    "reported completion time (days)",
    "reported number of office visits",
    "hassle level (1-5)",
    "intermediary/broker involvement",
    "location",
    "service category",
  ],
  license: "https://jhamela.local/ (see Terms of Use)",
  isAccessibleForFree: true,
};

// Helper to generate a WebPage schema for service intelligence pages
export function servicePageSchema(serviceSlug: string, serviceName: string, reportCount: number, sufficiencyState: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${serviceName} — বাস্তব অভিজ্ঞতা ও কমিউনিটি তথ্য | JHAMELA`,
    description: `Community-reported experiences with ${serviceName} in Bangladesh. Anonymous reports on cost, time, visits, hassle, and intermediary involvement.`,
    url: `${BASE_URL}/services/${encodeURIComponent(serviceSlug)}`,
    isPartOf: website,
    about: {
      "@type": "Thing",
      name: serviceName,
    },
    mainEntity: {
      "@type": "Dataset",
      name: `${serviceName} — Community Experience Data`,
      description: `Anonymized community reports about ${serviceName}. ${reportCount} approved report(s). Data confidence: ${sufficiencyState}.`,
      variableMeasured: dataset.variableMeasured,
      spatialCoverage: "Bangladesh",
    },
    publisher: organization,
  };
}

// Helper for breadcrumb schema
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// Get all schemas for the homepage
export function getHomepageSchemas() {
  return [organization, website, dataset];
}

// Get schemas for a specific service page
export function getServiceSchemas(serviceSlug: string, serviceName: string, reportCount: number, sufficiencyState: string) {
  return [
    servicePageSchema(serviceSlug, serviceName, reportCount, sufficiencyState),
    breadcrumbSchema([
      { name: "JHAMELA", url: BASE_URL },
      { name: serviceName, url: `${BASE_URL}/services/${encodeURIComponent(serviceSlug)}` },
    ]),
  ];
}
