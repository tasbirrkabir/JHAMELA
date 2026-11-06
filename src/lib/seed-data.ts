/**
 * JHAMELA - Canonical Taxonomy Seed Data
 * -----------------------------------------------
 * Source of truth: JHAMELA_PRD.md (MVP focus: Bangladesh public-service &
 * bureaucratic tasks). This module contains REAL canonical taxonomy only -
 * categories, services (bilingual + aliases) and Bangladesh administrative
 * geography. No fake community reports, no fake statistics.
 *
 * Conventions:
 *  - slugs are kebab-case, unique and stable identifiers.
 *  - Bengali strings are natural, accurate Unicode Bengali (not machine-translated).
 *  - aliases cover Bengali, English, mixed, abbreviations, colloquialisms and
 *    common spelling variants - this powers the bilingual search index.
 *  - officialInfoUrl is included only where a real, well-known Bangladesh
 *    government portal exists; otherwise it is omitted.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SeedCategory {
  slug: string
  nameBn: string
  nameEn: string
}

export interface SeedService {
  slug: string
  nameBn: string
  nameEn: string
  categorySlug: string
  descriptionBn: string
  descriptionEn: string
  aliases: { bn: string[]; en: string[] }
  officialInfoUrl?: string
}

export interface SeedLocation {
  slug: string
  countryCode: string // "BD"
  division: string // English division name
  divisionBn: string // Bengali division name
  district: string // English district name
  districtBn: string // Bengali district name
  cityArea?: string
  aliases: { bn: string[]; en: string[] }
}

// ---------------------------------------------------------------------------
// Categories (8)
// ---------------------------------------------------------------------------

export const seedCategories: SeedCategory[] = [
  {
    slug: "passport",
    nameBn: "পাসপোর্ট",
    nameEn: "Passport",
  },
  {
    slug: "nid",
    nameBn: "জাতীয় পরিচয়পত্র",
    nameEn: "National ID (NID)",
  },
  {
    slug: "birth",
    nameBn: "জন্ম নিবন্ধন",
    nameEn: "Birth Registration",
  },
  {
    slug: "driving-licence",
    nameBn: "ড্রাইভিং লাইসেন্স",
    nameEn: "Driving Licence",
  },
  {
    slug: "trade-licence",
    nameBn: "ট্রেড লাইসেন্স",
    nameEn: "Trade Licence",
  },
  {
    slug: "land",
    nameBn: "ভূমি সংক্রান্ত",
    nameEn: "Land Services",
  },
  {
    slug: "certificates",
    nameBn: "সনদপত্র ও দলিল",
    nameEn: "Certificates & Documents",
  },
  {
    slug: "public-office",
    nameBn: "অন্যান্য সরকারি সেবা",
    nameEn: "Other Public Office Services",
  },
]

// ---------------------------------------------------------------------------
// Services (~27 across the 8 categories)
// ---------------------------------------------------------------------------

export const seedServices: SeedService[] = [
  // --- Passport -------------------------------------------------------------
  {
    slug: "passport-new-application",
    nameBn: "নতুন পাসপোর্ট আবেদন",
    nameEn: "New Passport Application",
    categorySlug: "passport",
    descriptionBn:
      "বাংলাদেশ ই-পাসপোর্ট বা মেশিন রিডেবল পাসপোর্টের জন্য নতুন আবেদন দাখিলের সেবা।",
    descriptionEn:
      "Apply for a new Bangladeshi e-passport or machine-readable passport.",
    aliases: {
      bn: ["নতুন পাসপোর্ট", "ই পাসপোর্ট", "ই-পাসপোর্ট", "পাসপোর্ট করাবো", "ম্র পাসপোর্ট"],
      en: ["new passport", "passport application", "e-passport", "epassport", "MRP"],
    },
    officialInfoUrl: "https://www.epassport.gov.bd",
  },
  {
    slug: "passport-renewal",
    nameBn: "পাসপোর্ট নবায়ন",
    nameEn: "Passport Renewal",
    categorySlug: "passport",
    descriptionBn:
      "মেয়াদোত্তীর্ণ বা শেষ হয়ে যাওয়া পাসপোর্ট নবায়ন বা পুনরায় ইস্যুর আবেদন।",
    descriptionEn:
      "Renew or re-issue an expired or soon-to-expire Bangladeshi passport.",
    aliases: {
      bn: ["পাসপোর্ট রিনিউ", "পাসপোর্ট নবায়ন", "পাসপোর্ট রি-ইস্যু", "পুরোনো পাসপোর্ট নবায়ন"],
      en: ["passport renewal", "passport reissue", "re-issue passport", "renew passport"],
    },
    officialInfoUrl: "https://www.epassport.gov.bd",
  },
  {
    slug: "passport-correction",
    nameBn: "পাসপোর্ট তথ্য সংশোধন",
    nameEn: "Passport Data Correction",
    categorySlug: "passport",
    descriptionBn:
      "পাসপোর্টে ভুল নাম, জন্ম তারিখ বা অন্য কোনো তথ্য সংশোধনের আবেদন।",
    descriptionEn:
      "Correction of incorrect personal details (name, date of birth, etc.) on a passport.",
    aliases: {
      bn: ["পাসপোর্ট ভুল সংশোধন", "পাসপোর্টে নাম সংশোধন", "পাসপোর্ট তথ্য পরিবর্তন"],
      en: ["passport correction", "passport amendment", "passport detail change"],
    },
    officialInfoUrl: "https://www.epassport.gov.bd",
  },
  {
    slug: "passport-lost",
    nameBn: "হারানো পাসপোর্ট পুনরুদ্ধার",
    nameEn: "Lost Passport Reissue",
    categorySlug: "passport",
    descriptionBn:
      "হারিয়ে যাওয়া বা চুরি হওয়া পাসপোর্টের বিরুদ্ধে জিডি ও নতুন পাসপোর্ট ইস্যুর আবেদন।",
    descriptionEn:
      "File a GD for a lost/stolen passport and apply for a replacement passport.",
    aliases: {
      bn: ["হারানো পাসপোর্ট", "পাসপোর্ট হারিয়েছে", "পাসপোর্ট চুরি", "ডুপ্লিকেট পাসপোর্ট"],
      en: ["lost passport", "stolen passport", "duplicate passport", "passport replacement"],
    },
    officialInfoUrl: "https://www.epassport.gov.bd",
  },

  // --- NID ------------------------------------------------------------------
  {
    slug: "nid-new-registration",
    nameBn: "নতুন জাতীয় পরিচয়পত্র নিবন্ধন",
    nameEn: "New NID Registration",
    categorySlug: "nid",
    descriptionBn:
      "নতুন ভোটার হিসেবে নিবন্ধন ও জাতীয় পরিচয়পত্র (NID) ইস্যুর আবেদন।",
    descriptionEn:
      "Register as a new voter and apply for a National ID (NID) card.",
    aliases: {
      bn: ["নতুন এনআইডি", "ভোটার কার্ড", "ভোটার আইডি", "জাপো নিবন্ধন", "নতুন ভোটার নিবন্ধন"],
      en: ["new NID", "voter card", "voter ID", "NID registration", "new voter registration"],
    },
    officialInfoUrl: "https://services.nidw.gov.bd",
  },
  {
    slug: "nid-correction",
    nameBn: "জাতীয় পরিচয়পত্র তথ্য সংশোধন",
    nameEn: "NID Data Correction",
    categorySlug: "nid",
    descriptionBn:
      "এনআইডি কার্ডে ভুল নাম, জন্ম তারিখ, ঠিকানা বা অন্য তথ্য সংশোধনের আবেদন।",
    descriptionEn:
      "Correction of personal details (name, DOB, address, etc.) on a National ID card.",
    aliases: {
      bn: ["এনআইডি সংশোধন", "ভোটার কার্ড সংশোধন", "এনআইডি তথ্য পরিবর্তন", "জাপো সংশোধন"],
      en: ["NID correction", "NID update", "voter card correction", "NID amend", "NID fix"],
    },
    officialInfoUrl: "https://services.nidw.gov.bd",
  },
  {
    slug: "nid-smart-card",
    nameBn: "এনআইডি স্মার্ট কার্ড আবেদন",
    nameEn: "NID Smart Card Application",
    categorySlug: "nid",
    descriptionBn:
      "হারানো বা নষ্ট স্মার্ট কার্ড পুনরুদ্ধার কিংবা নতুন স্মার্ট কার্ডের আবেদন।",
    descriptionEn:
      "Apply for a new or replacement NID smart card.",
    aliases: {
      bn: ["স্মার্ট কার্ড", "এনআইডি স্মার্ট কার্ড", "ভোটার স্মার্ট কার্ড", "স্মার্ট আইডি"],
      en: ["smart card", "NID smart card", "smart ID", "voter smart card"],
    },
    officialInfoUrl: "https://services.nidw.gov.bd",
  },
  {
    slug: "nid-lost-card",
    nameBn: "হারানো এনআইডি কার্ড পুনরুদ্ধার",
    nameEn: "Lost NID Card Replacement",
    categorySlug: "nid",
    descriptionBn:
      "হারিয়ে যাওয়া এনআইডি কার্ডের বিরুদ্ধে জিডি ও ডুপ্লিকেট কার্ড ইস্যুর আবেদন।",
    descriptionEn:
      "File a GD and apply for a duplicate NID card after losing the original.",
    aliases: {
      bn: ["এনআইডি হারিয়েছে", "হারানো ভোটার কার্ড", "এনআইডি ডুপ্লিকেট", "ভোটার কার্ড হারানো"],
      en: ["lost NID", "duplicate NID", "lost voter card", "NID replacement"],
    },
    officialInfoUrl: "https://services.nidw.gov.bd",
  },

  // --- Birth registration ---------------------------------------------------
  {
    slug: "birth-certificate-new",
    nameBn: "জন্ম নিবন্ধন সনদ (নতুন)",
    nameEn: "New Birth Certificate",
    categorySlug: "birth",
    descriptionBn:
      "নতুন জন্ম নিবন্ধন সনদ তৈরির আবেদন - অনলাইন বা ইউনিয়ন/পৌরসভা/সিটি কর্পোরেশন অফিসে।",
    descriptionEn:
      "Apply for a new birth registration certificate via the online portal or local office.",
    aliases: {
      bn: ["জন্ম সনদ", "জন্ম নিবন্ধন", "জন্ম রেজিস্ট্রেশন", "জন্ম সার্টিফিকেট", "নতুন জন্ম সনদ"],
      en: ["birth certificate", "birth registration", "new birth certificate"],
    },
    officialInfoUrl: "https://bdris.gov.bd",
  },
  {
    slug: "birth-certificate-copy",
    nameBn: "জন্ম সনদের সংখ্যায়িত কপি",
    nameEn: "Birth Certificate Certified Copy",
    categorySlug: "birth",
    descriptionBn:
      "আগে থেকে থাকা জন্ম নিবন্ধন থেকে সংখ্যায়িত/অনলাইন কপি সংগ্রহের আবেদন।",
    descriptionEn:
      "Obtain a certified or online copy of an existing birth registration record.",
    aliases: {
      bn: ["জন্ম সনদের কপি", "সংখ্যায়িত কপি", "জন্ম সনদ প্রিন্ট", "জন্ম নিবন্ধন কপি"],
      en: ["birth certificate copy", "certified copy", "birth record copy", "print birth certificate"],
    },
    officialInfoUrl: "https://bdris.gov.bd",
  },
  {
    slug: "birth-certificate-correction",
    nameBn: "জন্ম সনদ সংশোধন",
    nameEn: "Birth Certificate Correction",
    categorySlug: "birth",
    descriptionBn:
      "জন্ম সনদে ভুল নাম, জন্ম তারিখ, বাবা-মায়ের নাম বা অন্য তথ্য সংশোধনের আবেদন।",
    descriptionEn:
      "Correction of incorrect personal details on a birth registration certificate.",
    aliases: {
      bn: ["জন্ম সনদ ভুল সংশোধন", "জন্ম নিবন্ধন সংশোধন", "জন্ম সনদ তথ্য পরিবর্তন"],
      en: ["birth certificate correction", "birth record amendment", "birth certificate fix"],
    },
    officialInfoUrl: "https://bdris.gov.bd",
  },

  // --- Driving licence ------------------------------------------------------
  {
    slug: "driving-licence-new",
    nameBn: "নতুন ড্রাইভিং লাইসেন্স",
    nameEn: "New Driving Licence",
    categorySlug: "driving-licence",
    descriptionBn:
      "বিআরটিএ-র অধীনে নতুন ড্রাইভিং লাইসেন্সের আবেদন - লেখাপরীক্ষা ও প্র্যাক্টিক্যাল টেস্ট সহ।",
    descriptionEn:
      "Apply for a new driving licence via BRTA, including written and practical tests.",
    aliases: {
      bn: ["নতুন ড্রাইভিং", "ড্রাইভিং লাইসেন্স", "লাইসেন্স করাবো", "ডিএল", "ব্রিটা লাইসেন্স"],
      en: ["driving licence", "driving license", "DL", "new DL", "BRTA licence", "learner licence"],
    },
    officialInfoUrl: "https://brta.gov.bd",
  },
  {
    slug: "driving-licence-renewal",
    nameBn: "ড্রাইভিং লাইসেন্স নবায়ন",
    nameEn: "Driving Licence Renewal",
    categorySlug: "driving-licence",
    descriptionBn:
      "মেয়াদোত্তীর্ণ ড্রাইভিং লাইসেন্স নবায়ন বা মেয়াদ বৃদ্ধির আবেদন।",
    descriptionEn:
      "Renew an expired driving licence or extend its validity via BRTA.",
    aliases: {
      bn: ["ড্রাইভিং রিনিউ", "লাইসেন্স নবায়ন", "ডিএল রিনিউয়াল", "লাইসেন্স মেয়াদ বাড়ানো"],
      en: ["DL renewal", "driving licence renewal", "driving license renewal", "renew DL"],
    },
    officialInfoUrl: "https://brta.gov.bd",
  },
  {
    slug: "driving-licence-duplicate",
    nameBn: "ডুপ্লিকেট ড্রাইভিং লাইসেন্স",
    nameEn: "Duplicate Driving Licence",
    categorySlug: "driving-licence",
    descriptionBn:
      "হারানো, নষ্ট বা ক্ষতিগ্রস্ত ড্রাইভিং লাইসেন্সের বিপরীতে ডুপ্লিকেট কার্ড ইস্যুর আবেদন।",
    descriptionEn:
      "Apply for a duplicate driving licence if the original is lost, damaged or destroyed.",
    aliases: {
      bn: ["ডুপ্লিকেট লাইসেন্স", "হারানো ড্রাইভিং লাইসেন্স", "লাইসেন্ড ডুপ্লিকেট"],
      en: ["duplicate DL", "duplicate driving licence", "lost driving licence", "replacement DL"],
    },
    officialInfoUrl: "https://brta.gov.bd",
  },

  // --- Trade licence --------------------------------------------------------
  {
    slug: "trade-licence-new",
    nameBn: "নতুন ট্রেড লাইসেন্স",
    nameEn: "New Trade Licence",
    categorySlug: "trade-licence",
    descriptionBn:
      "সিটি কর্পোরেশন, পৌরসভা বা ইউনিয়ন পরিষদ থেকে ব্যবসার জন্য নতুন ট্রেড লাইসেন্স ইস্যুর আবেদন।",
    descriptionEn:
      "Apply for a new trade licence from the city corporation, municipality or union parishad.",
    aliases: {
      bn: ["ট্রেড লাইসেন্স", "টিএল", "নতুন টিএল", "ব্যবসার লাইসেন্স", "সিটি কর্পোরেশন ট্রেড লাইসেন্স"],
      en: ["trade licence", "trade license", "TL", "new TL", "business licence", "city corporation trade licence"],
    },
  },
  {
    slug: "trade-licence-renewal",
    nameBn: "ট্রেড লাইসেন্স নবায়ন",
    nameEn: "Trade Licence Renewal",
    categorySlug: "trade-licence",
    descriptionBn:
      "মেয়াদোত্তীর্ণ ট্রেড লাইসেন্স নবায়ন ও বার্ষিক ট্যাক্স পরিশোধের আবেদন।",
    descriptionEn:
      "Renew an expired trade licence and pay the annual tax at the issuing local body.",
    aliases: {
      bn: ["ট্রেড রিনিউ", "টিএল নবায়ন", "ট্রেড লাইসেন্স রিনিউ", "ট্রেড লাইসেন্স মেয়াদ বৃদ্ধি"],
      en: ["trade licence renewal", "trade license renewal", "TL renewal", "renew trade licence"],
    },
  },
  {
    slug: "trade-licence-correction",
    nameBn: "ট্রেড লাইসেন্স সংশোধন",
    nameEn: "Trade Licence Correction",
    categorySlug: "trade-licence",
    descriptionBn:
      "ট্রেড লাইসেন্সে ভুল ব্যবসার নাম, মালিকের নাম বা ঠিকানা সংশোধনের আবেদন।",
    descriptionEn:
      "Correction of business name, owner name or address on an existing trade licence.",
    aliases: {
      bn: ["ট্রেড লাইসেন্স ভুল সংশোধন", "টিএল সংশোধন", "ট্রেড লাইসেন্স তথ্য পরিবর্তন"],
      en: ["trade licence correction", "trade license amendment", "TL correction", "TL amend"],
    },
  },

  // --- Land -----------------------------------------------------------------
  {
    slug: "land-mutation",
    nameBn: "ভূমি মিউটেশন / নামজারি",
    nameEn: "Land Mutation (Namjari)",
    categorySlug: "land",
    descriptionBn:
      "ভূমির মালিকানা পরিবর্তনের পর নামজারি বা মিউটেশন সম্পন্ন করে নতুন মালিকের নামে রেকর্ড হালনাগাদের আবেদন।",
    descriptionEn:
      "Apply for land mutation (namjari) to update records in the new owner's name after transfer of ownership.",
    aliases: {
      bn: ["নামজারি", "মিউটেশন", "ভূমি বন্টন", "দখল নামজারি", "মিউটেশন কেস"],
      en: ["land mutation", "namjari", "mutation case", "land record update", "mutation of land"],
    },
    officialInfoUrl: "https://www.land.gov.bd",
  },
  {
    slug: "land-record-copy",
    nameBn: "ভূমির খতিয়ান / পর্চা সংগ্রহ",
    nameEn: "Land Record (Khatian / Porcha) Copy",
    categorySlug: "land",
    descriptionBn:
      "নামজারি বা মিউটেশন সম্পন্ন হওয়ার পর খতিয়ান/পর্চা সংগ্রহের আবেদন - ইউনিয়ন ভূমি অফিস বা অনলাইনে।",
    descriptionEn:
      "Obtain a copy of the land record (khatian / porcha) from the union land office or online portal.",
    aliases: {
      bn: ["খতিয়ান", "পর্চা", "এস এ খতিয়ান", "এসএ পর্চা", "ভূমি পর্চা", "মৌজা পর্চা"],
      en: ["khatian", "porcha", "land record", "SA khatian", "land porcha", "RS khatian"],
    },
    officialInfoUrl: "https://www.land.gov.bd",
  },
  {
    slug: "land-registration",
    nameBn: "ভূমি দলিল রেজিস্ট্রেশন",
    nameEn: "Land Deed Registration",
    categorySlug: "land",
    descriptionBn:
      "জমি ক্রয়-বিক্রয়ের সালিশ বা দলিল স্থানীয় সাব-রেজিস্ট্রি অফিসে রেজিস্ট্রেশনের আবেদন।",
    descriptionEn:
      "Register a sale or transfer deed for land at the local sub-registry office.",
    aliases: {
      bn: ["দলিল রেজিস্ট্রেশন", "দলিল দলিল", "জমির দলিল", "রেজিস্ট্রি অফিস", "সালিশনামা"],
      en: ["land registration", "deed registration", "sale deed", "land deed", "sub-registry"],
    },
    officialInfoUrl: "https://www.minland.gov.bd",
  },

  // --- Certificates & documents --------------------------------------------
  {
    slug: "police-clearance-certificate",
    nameBn: "পুলিশ ক্লিয়ারেন্স সার্টিফিকেট",
    nameEn: "Police Clearance Certificate",
    categorySlug: "certificates",
    descriptionBn:
      "বিদেশ ভ্রমণ, কর্মসংস্থান বা অভিবাসনের জন্য পুলিশ ক্লিয়ারেন্স সার্টিফিকেট (PCC) ইস্যুর আবেদন।",
    descriptionEn:
      "Apply for a Police Clearance Certificate (PCC) for travel, employment or immigration.",
    aliases: {
      bn: ["পিসিসি", "পুলিশ ক্লিয়ারেন্স", "পিসিসি সার্টিফিকেট", "ক্লিয়ারেন্স সার্টিফিকেট"],
      en: ["PCC", "police clearance", "police clearance certificate", "clearance certificate"],
    },
    officialInfoUrl: "https://pcc.police.gov.bd",
  },
  {
    slug: "inheritance-certificate",
    nameBn: "ওয়ারিশ সনদ",
    nameEn: "Inheritance Certificate (Warish)",
    categorySlug: "certificates",
    descriptionBn:
      "মৃত ব্যক্তির উত্তরাধিকারীদের তালিকা ও অংশ নির্ধারণ করে ইউনিয়ন পরিষদ থেকে ওয়ারিশ সনদ সংগ্রহের আবেদন।",
    descriptionEn:
      "Obtain an inheritance (warish) certificate from the union parishad listing legal heirs and their shares.",
    aliases: {
      bn: ["ওয়ারিশ", "ওয়ারিশ সনদ", "ওয়ারিশান", "ওয়ারিশনামা", "উত্তরাধিকার সনদ"],
      en: ["warish", "warishsan", "warish certificate", "inheritance certificate", "heir certificate"],
    },
  },
  {
    slug: "citizenship-certificate",
    nameBn: "নাগরিকত্ব সনদ",
    nameEn: "Citizenship Certificate",
    categorySlug: "certificates",
    descriptionBn:
      "বাংলাদেশী নাগরিক হিসেবে পরিচয় প্রমাণে নাগরিকত্ব সনদ সংগ্রহের আবেদন - সাধারণত ইউনিয়ন পরিষদ বা পৌরসভা থেকে।",
    descriptionEn:
      "Apply for a citizenship certificate, usually issued by the union parishad or municipality.",
    aliases: {
      bn: ["নাগরিকত্ব", "নাগরিক সনদ", "নাগরিকত্ব প্রমাণপত্র"],
      en: ["citizenship certificate", "citizenship", "citizen certificate"],
    },
  },
  {
    slug: "character-certificate",
    nameBn: "চারিত্রিক সনদপত্র",
    nameEn: "Character Certificate",
    categorySlug: "certificates",
    descriptionBn:
      "চাকরি, শিক্ষা বা অভিবাসনের জন্য চারিত্রিক সনদপত্র সংগ্রহের আবেদন - সাধারণত স্থানীয় ওয়ার্ড কমিশনার বা চেয়ারম্যানের মাধ্যমে।",
    descriptionEn:
      "Apply for a character certificate for employment, education or immigration purposes.",
    aliases: {
      bn: ["চারিত্রিক সনদ", "চরিত্র সনদ", "চারিত্রিক প্রশংসা সনদ"],
      en: ["character certificate", "character reference", "good conduct certificate"],
    },
  },

  // --- Other public-office services ----------------------------------------
  {
    slug: "tin-application",
    nameBn: "টিন (TIN) আবেদন",
    nameEn: "TIN Application",
    categorySlug: "public-office",
    descriptionBn:
      "জাতীয় রাজস্ব বোর্ড (এনবিআর)-এর অধীনে নতুন ট্যাক্স আইডেন্টিফিকেশন নম্বর (TIN) বা ই-টিন সংগ্রহের আবেদন।",
    descriptionEn:
      "Apply for a new Tax Identification Number (TIN / e-TIN) from the National Board of Revenue (NBR).",
    aliases: {
      bn: ["টিন", "ই-টিন", "এনবিআর টিন", "ট্যাক্স আইডি", "ট্যাক্স নম্বর"],
      en: ["TIN", "e-TIN", "eTIN", "tax ID", "tax identification number", "NBR TIN"],
    },
    officialInfoUrl: "https://secure.incometax.gov.bd",
  },
  {
    slug: "gas-connection-new",
    nameBn: "নতুন গ্যাস সংযোগ আবেদন",
    nameEn: "New Gas Connection Application",
    categorySlug: "public-office",
    descriptionBn:
      "আবাসিক বা বাণিজ্যিক ব্যবহারের জন্য টিটাস, কারগিল বা অন্য গ্যাস বিতরণ কোম্পানি থেকে নতুন গ্যাস সংযোগের আবেদন।",
    descriptionEn:
      "Apply for a new residential or commercial gas connection from a licensed gas distribution company.",
    aliases: {
      bn: ["গ্যাস সংযোগ", "নতুন গ্যাস লাইন", "গ্যাস কানেকশন", "পাইপ গ্যাস"],
      en: ["gas connection", "new gas connection", "gas line", "piped gas"],
    },
  },
  {
    slug: "electricity-connection-new",
    nameBn: "নতুন বিদ্যুৎ সংযোগ আবেদন",
    nameEn: "New Electricity Connection Application",
    categorySlug: "public-office",
    descriptionBn:
      "আবাসিক, বাণিজ্যিক বা শিল্প ব্যবহারের জন্য স্থানীয় বিতরণ কোম্পানি (DESCO, REB ইত্যাদি) থেকে নতুন বিদ্যুৎ সংযোগের আবেদন।",
    descriptionEn:
      "Apply for a new residential, commercial or industrial electricity connection from the local distribution utility.",
    aliases: {
      bn: ["বিদ্যুৎ সংযোগ", "নতুন বিদ্যুৎ লাইন", "ইলেকট্রিক কানেকশন", "বিদ্যুৎ কানেকশন"],
      en: ["electricity connection", "new electric connection", "power connection", "electric meter"],
    },
  },
]

// ---------------------------------------------------------------------------
// Locations - Bangladesh: 8 divisions + major districts (~40 entries)
// ---------------------------------------------------------------------------

export const seedLocations: SeedLocation[] = [
  // --- Barishal division ----------------------------------------------------
  {
    slug: "barishal-barishal",
    countryCode: "BD",
    division: "Barishal",
    divisionBn: "বরিশাল",
    district: "Barishal",
    districtBn: "বরিশাল",
    aliases: {
      bn: ["বরিশাল", "বরিশাল শহর"],
      en: ["Barisal", "Barishal", "Barishal city"],
    },
  },
  {
    slug: "barishal-barguna",
    countryCode: "BD",
    division: "Barishal",
    divisionBn: "বরিশাল",
    district: "Barguna",
    districtBn: "বরগুনা",
    aliases: {
      bn: ["বরগুনা"],
      en: ["Barguna"],
    },
  },
  {
    slug: "barishal-bhola",
    countryCode: "BD",
    division: "Barishal",
    divisionBn: "বরিশাল",
    district: "Bhola",
    districtBn: "ভোলা",
    aliases: {
      bn: ["ভোলা"],
      en: ["Bhola"],
    },
  },
  {
    slug: "barishal-patuakhali",
    countryCode: "BD",
    division: "Barishal",
    divisionBn: "বরিশাল",
    district: "Patuakhali",
    districtBn: "পটুয়াখালী",
    aliases: {
      bn: ["পটুয়াখালী", "কুয়াকাটা"],
      en: ["Patuakhali", "Kuakata"],
    },
  },

  // --- Chattogram division --------------------------------------------------
  {
    slug: "chattogram-chattogram",
    countryCode: "BD",
    division: "Chattogram",
    divisionBn: "চট্টগ্রাম",
    district: "Chattogram",
    districtBn: "চট্টগ্রাম",
    aliases: {
      bn: ["চট্টগ্রাম", "চাটগাঁ", "চিটাগাং"],
      en: ["Chittagong", "Chattogram", "Chatgamiya"],
    },
  },
  {
    slug: "chattogram-cumilla",
    countryCode: "BD",
    division: "Chattogram",
    divisionBn: "চট্টগ্রাম",
    district: "Cumilla",
    districtBn: "কুমিল্লা",
    aliases: {
      bn: ["কুমিল্লা"],
      en: ["Comilla", "Cumilla"],
    },
  },
  {
    slug: "chattogram-coxs-bazar",
    countryCode: "BD",
    division: "Chattogram",
    divisionBn: "চট্টগ্রাম",
    district: "Cox's Bazar",
    districtBn: "কক্সবাজার",
    aliases: {
      bn: ["কক্সবাজার"],
      en: ["Coxs Bazar", "Cox's Bazar", "Coxsbazar"],
    },
  },
  {
    slug: "chattogram-noakhali",
    countryCode: "BD",
    division: "Chattogram",
    divisionBn: "চট্টগ্রাম",
    district: "Noakhali",
    districtBn: "নোয়াখালী",
    aliases: {
      bn: ["নোয়াখালী", "নোৱাখালী"],
      en: ["Noakhali"],
    },
  },
  {
    slug: "chattogram-feni",
    countryCode: "BD",
    division: "Chattogram",
    divisionBn: "চট্টগ্রাম",
    district: "Feni",
    districtBn: "ফেনী",
    aliases: {
      bn: ["ফেনী"],
      en: ["Feni"],
    },
  },
  {
    slug: "chattogram-lakshmipur",
    countryCode: "BD",
    division: "Chattogram",
    divisionBn: "চট্টগ্রাম",
    district: "Lakshmipur",
    districtBn: "লক্ষ্মীপুর",
    aliases: {
      bn: ["লক্ষ্মীপুর"],
      en: ["Lakshmipur", "Laxmipur"],
    },
  },

  // --- Dhaka division -------------------------------------------------------
  {
    slug: "dhaka-dhaka",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Dhaka",
    districtBn: "ঢাকা",
    aliases: {
      bn: ["ঢাকা", "ঢাকা শহর", "ঢাকা মেট্রো"],
      en: ["Dhaka", "Dacca", "Dhaka city"],
    },
  },
  {
    slug: "dhaka-gazipur",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Gazipur",
    districtBn: "গাজীপুর",
    aliases: {
      bn: ["গাজীপুর", "গাজিপুর"],
      en: ["Gazipur", "Gazipur city"],
    },
  },
  {
    slug: "dhaka-narayanganj",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Narayanganj",
    districtBn: "নারায়ণগঞ্জ",
    aliases: {
      bn: ["নারায়ণগঞ্জ"],
      en: ["Narayanganj"],
    },
  },
  {
    slug: "dhaka-narsingdi",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Narsingdi",
    districtBn: "নরসিংদী",
    aliases: {
      bn: ["নরসিংদী"],
      en: ["Narsingdi"],
    },
  },
  {
    slug: "dhaka-munshiganj",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Munshiganj",
    districtBn: "মুন্সিগঞ্জ",
    aliases: {
      bn: ["মুন্সিগঞ্জ"],
      en: ["Munshiganj", "Munsiganj"],
    },
  },
  {
    slug: "dhaka-manikganj",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Manikganj",
    districtBn: "মানিকগঞ্জ",
    aliases: {
      bn: ["মানিকগঞ্জ"],
      en: ["Manikganj"],
    },
  },
  {
    slug: "dhaka-tangail",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Tangail",
    districtBn: "টাঙ্গাইল",
    aliases: {
      bn: ["টাঙ্গাইল"],
      en: ["Tangail"],
    },
  },
  {
    slug: "dhaka-faridpur",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Faridpur",
    districtBn: "ফরিদপুর",
    aliases: {
      bn: ["ফরিদপুর"],
      en: ["Faridpur"],
    },
  },
  {
    slug: "dhaka-gopalganj",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Gopalganj",
    districtBn: "গোপালগঞ্জ",
    aliases: {
      bn: ["গোপালগঞ্জ"],
      en: ["Gopalganj"],
    },
  },
  {
    slug: "dhaka-kishoreganj",
    countryCode: "BD",
    division: "Dhaka",
    divisionBn: "ঢাকা",
    district: "Kishoreganj",
    districtBn: "কিশোরগঞ্জ",
    aliases: {
      bn: ["কিশোরগঞ্জ"],
      en: ["Kishoreganj"],
    },
  },

  // --- Khulna division ------------------------------------------------------
  {
    slug: "khulna-khulna",
    countryCode: "BD",
    division: "Khulna",
    divisionBn: "খুলনা",
    district: "Khulna",
    districtBn: "খুলনা",
    aliases: {
      bn: ["খুলনা", "খুলনা শহর"],
      en: ["Khulna", "Khulna city"],
    },
  },
  {
    slug: "khulna-jashore",
    countryCode: "BD",
    division: "Khulna",
    divisionBn: "খুলনা",
    district: "Jashore",
    districtBn: "যশোর",
    aliases: {
      bn: ["যশোর"],
      en: ["Jessore", "Jashore"],
    },
  },
  {
    slug: "khulna-satkhira",
    countryCode: "BD",
    division: "Khulna",
    divisionBn: "খুলনা",
    district: "Satkhira",
    districtBn: "সাতক্ষীরা",
    aliases: {
      bn: ["সাতক্ষীরা"],
      en: ["Satkhira"],
    },
  },
  {
    slug: "khulna-bagerhat",
    countryCode: "BD",
    division: "Khulna",
    divisionBn: "খুলনা",
    district: "Bagerhat",
    districtBn: "বাগেরহাট",
    aliases: {
      bn: ["বাগেরহাট"],
      en: ["Bagerhat"],
    },
  },
  {
    slug: "khulna-kushtia",
    countryCode: "BD",
    division: "Khulna",
    divisionBn: "খুলনা",
    district: "Kushtia",
    districtBn: "কুষ্টিয়া",
    aliases: {
      bn: ["কুষ্টিয়া"],
      en: ["Kushtia"],
    },
  },

  // --- Mymensingh division --------------------------------------------------
  {
    slug: "mymensingh-mymensingh",
    countryCode: "BD",
    division: "Mymensingh",
    divisionBn: "ময়মনসিংহ",
    district: "Mymensingh",
    districtBn: "ময়মনসিংহ",
    aliases: {
      bn: ["ময়মনসিংহ"],
      en: ["Mymensingh", "Momenshahi"],
    },
  },
  {
    slug: "mymensingh-netrokona",
    countryCode: "BD",
    division: "Mymensingh",
    divisionBn: "ময়মনসিংহ",
    district: "Netrokona",
    districtBn: "নেত্রকোণা",
    aliases: {
      bn: ["নেত্রকোণা"],
      en: ["Netrokona", "Netrakona"],
    },
  },
  {
    slug: "mymensingh-jamalpur",
    countryCode: "BD",
    division: "Mymensingh",
    divisionBn: "ময়মনসিংহ",
    district: "Jamalpur",
    districtBn: "জামালপুর",
    aliases: {
      bn: ["জামালপুর"],
      en: ["Jamalpur"],
    },
  },

  // --- Rajshahi division ----------------------------------------------------
  {
    slug: "rajshahi-rajshahi",
    countryCode: "BD",
    division: "Rajshahi",
    divisionBn: "রাজশাহী",
    district: "Rajshahi",
    districtBn: "রাজশাহী",
    aliases: {
      bn: ["রাজশাহী", "রাজশাহী শহর"],
      en: ["Rajshahi", "Rajshahi city"],
    },
  },
  {
    slug: "rajshahi-bogura",
    countryCode: "BD",
    division: "Rajshahi",
    divisionBn: "রাজশাহী",
    district: "Bogura",
    districtBn: "বগুড়া",
    aliases: {
      bn: ["বগুড়া"],
      en: ["Bogura", "Bogra"],
    },
  },
  {
    slug: "rajshahi-pabna",
    countryCode: "BD",
    division: "Rajshahi",
    divisionBn: "রাজশাহী",
    district: "Pabna",
    districtBn: "পাবনা",
    aliases: {
      bn: ["পাবনা"],
      en: ["Pabna"],
    },
  },
  {
    slug: "rajshahi-natore",
    countryCode: "BD",
    division: "Rajshahi",
    divisionBn: "রাজশাহী",
    district: "Natore",
    districtBn: "নাটোর",
    aliases: {
      bn: ["নাটোর"],
      en: ["Natore"],
    },
  },

  // --- Rangpur division -----------------------------------------------------
  {
    slug: "rangpur-rangpur",
    countryCode: "BD",
    division: "Rangpur",
    divisionBn: "রংপুর",
    district: "Rangpur",
    districtBn: "রংপুর",
    aliases: {
      bn: ["রংপুর", "রংপুর শহর"],
      en: ["Rangpur", "Rongpur"],
    },
  },
  {
    slug: "rangpur-dinajpur",
    countryCode: "BD",
    division: "Rangpur",
    divisionBn: "রংপুর",
    district: "Dinajpur",
    districtBn: "দিনাজপুর",
    aliases: {
      bn: ["দিনাজপুর"],
      en: ["Dinajpur"],
    },
  },
  {
    slug: "rangpur-nilphamari",
    countryCode: "BD",
    division: "Rangpur",
    divisionBn: "রংপুর",
    district: "Nilphamari",
    districtBn: "নীলফামারী",
    aliases: {
      bn: ["নীলফামারী"],
      en: ["Nilphamari"],
    },
  },
  {
    slug: "rangpur-panchagarh",
    countryCode: "BD",
    division: "Rangpur",
    divisionBn: "রংপুর",
    district: "Panchagarh",
    districtBn: "পঞ্চগড়",
    aliases: {
      bn: ["পঞ্চগড়"],
      en: ["Panchagarh", "Panchagar"],
    },
  },

  // --- Sylhet division ------------------------------------------------------
  {
    slug: "sylhet-sylhet",
    countryCode: "BD",
    division: "Sylhet",
    divisionBn: "সিলেট",
    district: "Sylhet",
    districtBn: "সিলেট",
    aliases: {
      bn: ["সিলেট", "শ্রীহট্ট"],
      en: ["Sylhet", "Srihatta"],
    },
  },
  {
    slug: "sylhet-sunamganj",
    countryCode: "BD",
    division: "Sylhet",
    divisionBn: "সিলেট",
    district: "Sunamganj",
    districtBn: "সুনামগঞ্জ",
    aliases: {
      bn: ["সুনামগঞ্জ"],
      en: ["Sunamganj"],
    },
  },
  {
    slug: "sylhet-moulvibazar",
    countryCode: "BD",
    division: "Sylhet",
    divisionBn: "সিলেট",
    district: "Moulvibazar",
    districtBn: "মৌলভীবাজার",
    aliases: {
      bn: ["মৌলভীবাজার", "মৌলভিবাজার"],
      en: ["Moulvibazar", "Maulvibazar"],
    },
  },
  {
    slug: "sylhet-habiganj",
    countryCode: "BD",
    division: "Sylhet",
    divisionBn: "সিলেট",
    district: "Habiganj",
    districtBn: "হবিগঞ্জ",
    aliases: {
      bn: ["হবিগঞ্জ"],
      en: ["Habiganj"],
    },
  },
]
