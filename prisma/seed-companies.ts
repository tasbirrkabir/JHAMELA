// JHAMELA — Seed recognized Bangladesh companies for Workplace Experiences
// Populates canonical organizations (Tech, Agencies, Banks, E-commerce, NGOs) with 0 fake reports.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const SEED_COMPANIES = [
  // Tech & Software
  {
    slug: "brain-station-23",
    nameBn: "ব্রেন স্টেশন ২৩",
    nameEn: "Brain Station 23",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://brainstation-23.com",
  },
  {
    slug: "kaz-software",
    nameBn: "কাজ সফটওয়্যার",
    nameEn: "Kaz Software",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://kaz.com.bd",
  },
  {
    slug: "cefalo-bangladesh",
    nameBn: "সেফালো বাংলাদেশ",
    nameEn: "Cefalo Bangladesh",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://cefalo.com",
  },
  {
    slug: "bjit-group",
    nameBn: "বিজেআইটি",
    nameEn: "BJIT Group",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://bjitgroup.com",
  },
  {
    slug: "enosis-solutions",
    nameBn: "এনোসিস সলিউশনস",
    nameEn: "Enosis Solutions",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://enosisbd.com",
  },
  {
    slug: "selise-digital-platforms",
    nameBn: "সেলিস ডিজিটাল প্ল্যাটফর্মস",
    nameEn: "SELISE Digital Platforms",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://selisegroup.com",
  },
  {
    slug: "leadsoft-bangladesh",
    nameBn: "লিডসফট বাংলাদেশ",
    nameEn: "LEADS Corporation / LeadSoft",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://leads.com.bd",
  },
  {
    slug: "dynamic-solution-innovators",
    nameBn: "ডায়নামিক সলিউশন ইনোভেটরস (DSi)",
    nameEn: "Dynamic Solution Innovators (DSi)",
    industry: "tech",
    city: "Dhaka",
    websiteUrl: "https://dsinnovators.com",
  },

  // E-commerce, Delivery & Consumer Tech
  {
    slug: "pathao",
    nameBn: "পাঠাও",
    nameEn: "Pathao",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://pathao.com",
  },
  {
    slug: "chaldal",
    nameBn: "চালডাল",
    nameEn: "Chaldal",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://chaldal.com",
  },
  {
    slug: "bkash",
    nameBn: "বিকাশ",
    nameEn: "bKash Limited",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://bkash.com",
  },
  {
    slug: "shopup",
    nameBn: "শপআপ",
    nameEn: "ShopUp",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://shopup.org",
  },
  {
    slug: "daraz-bangladesh",
    nameBn: "দারাজ বাংলাদেশ",
    nameEn: "Daraz Bangladesh",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://daraz.com.bd",
  },
  {
    slug: "paperfly",
    nameBn: "পেপারফ্লাই",
    nameEn: "Paperfly",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://paperfly.com.bd",
  },
  {
    slug: "steadfast-courier",
    nameBn: "স্টেডফাস্ট কুরিয়ার",
    nameEn: "Steadfast Courier",
    industry: "ecommerce",
    city: "Dhaka",
    websiteUrl: "https://steadfast.com.bd",
  },

  // Advertising & Creative Agencies
  {
    slug: "magnito-digital",
    nameBn: "ম্যাগনিটো ডিজিটাল",
    nameEn: "Magnito Digital",
    industry: "agency",
    city: "Dhaka",
    websiteUrl: "https://magnitodigital.com",
  },
  {
    slug: "asiatic-mcl",
    nameBn: "এশিয়াটিক এমসিএল",
    nameEn: "Asiatic MCL",
    industry: "agency",
    city: "Dhaka",
    websiteUrl: "https://asiatic360.com",
  },
  {
    slug: "grey-bangladesh",
    nameBn: "গ্রে বাংলাদেশ",
    nameEn: "Grey Advertising Bangladesh",
    industry: "agency",
    city: "Dhaka",
    websiteUrl: "https://grey.com",
  },
  {
    slug: "adcomm",
    nameBn: "অ্যাডকম",
    nameEn: "Adcomm Limited",
    industry: "agency",
    city: "Dhaka",
    websiteUrl: "https://adcomm.com.bd",
  },

  // Banking & Financial Institutions
  {
    slug: "brac-bank",
    nameBn: "ব্র্যাক ব্যাংক",
    nameEn: "BRAC Bank PLC",
    industry: "bank",
    city: "Dhaka",
    websiteUrl: "https://bracbank.com",
  },
  {
    slug: "city-bank",
    nameBn: "দি সিটি ব্যাংক",
    nameEn: "The City Bank Limited",
    industry: "bank",
    city: "Dhaka",
    websiteUrl: "https://thecitybank.com",
  },
  {
    slug: "eastern-bank",
    nameBn: "ইস্টার্ন ব্যাংক (EBL)",
    nameEn: "Eastern Bank PLC (EBL)",
    industry: "bank",
    city: "Dhaka",
    websiteUrl: "https://ebl.com.bd",
  },
];

async function main() {
  console.log("🏢 Seeding recognized Bangladesh employers...");
  let count = 0;
  for (const c of SEED_COMPANIES) {
    await prisma.company.upsert({
      where: { slug: c.slug },
      update: {
        nameBn: c.nameBn,
        nameEn: c.nameEn,
        industry: c.industry,
        city: c.city,
        websiteUrl: c.websiteUrl,
        active: true,
      },
      create: {
        slug: c.slug,
        nameBn: c.nameBn,
        nameEn: c.nameEn,
        industry: c.industry,
        city: c.city,
        websiteUrl: c.websiteUrl,
        active: true,
      },
    });
    count++;
  }
  console.log(`✅ Seeded ${count} companies successfully.`);
}

main()
  .catch((e) => {
    console.error("Failed to seed companies:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
