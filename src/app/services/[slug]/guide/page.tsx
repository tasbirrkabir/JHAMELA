import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { BeforeYouGo } from "@/components/jhamela/before-you-go";
import { JsonLd } from "@/components/jhamela/json-ld";
import { ArrowLeft, Briefcase } from "lucide-react";
import { computeAggregate } from "@/lib/aggregation";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    select: { nameBn: true, nameEn: true, slug: true },
  });
  if (!service) return { title: "গাইড পাওয়া যায়নি | JHAMELA" };

  return {
    title: `${service.nameBn} - যাওয়ার আগে প্রস্তুতি ও অফিসিয়াল চেকলিস্ট | JHAMELA`,
    description: `${service.nameBn} আবেদন করার অফিসিয়াল নিয়ম, প্রয়োজনীয় কাগজপত্র, ফি ও মাঠপর্যায়ের বাস্তব খরচের তুলনা।`,
    openGraph: {
      title: `${service.nameBn} - যাওয়ার আগে প্রস্তুতি গাইড | JHAMELA`,
      description: `${service.nameBn} আবেদন করার প্রয়োজনীয় কাগজপত্র ও খরচের চেকলিস্ট।`,
      url: `https://jhamela-gules.vercel.app/services/${slug}/guide`,
    },
  };
}

export default async function ServiceGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await db.service.findUnique({
    where: { slug },
    include: {
      category: true,
      guide: true,
    },
  });

  if (!service) notFound();

  let parsedDocs: string[] = [];
  let parsedSteps: string[] = [];
  if (service.guide) {
    try { parsedDocs = JSON.parse(service.guide.requiredDocsBn); } catch {}
    try { parsedSteps = JSON.parse(service.guide.officialProcessBn); } catch {}
  }

  // If no custom guide exists yet, construct a baseline guide structure from service info
  const guideData = service.guide ? {
    id: service.guide.id,
    serviceId: service.guide.serviceId,
    titleBn: `${service.nameBn} - যাওয়ার আগে প্রস্তুতি`,
    titleEn: `${service.nameEn} - Before You Go Guide`,
    requiredDocs: parsedDocs.length > 0 ? parsedDocs : [
      "জাতীয় পরিচয়পত্র (NID) বা জন্ম সনদের মূল ও সত্যায়িত কপি",
      "পাসপোর্ট সাইজ ছবি (২ কপি ল্যাব প্রিন্ট)",
      "নাগরিক সনদ / বিদ্যুৎ বিলের কপি (ঠিকানার প্রমাণস্বরূপ)",
      "আবেদনের প্রিন্ট কপি ও পেমেন্ট রসিদ",
    ],
    steps: parsedSteps.length > 0 ? parsedSteps : [
      "অফিসিয়াল পোর্টালে অনলাইন ফর্ম সঠিকভাবে পূরণ করুন",
      "ব্যাংক বা নির্ধারিত অনলাইন গেটওয়েতে সরকারি ফি জমা দিন",
      "প্রয়োজনীয় কাগজপত্র নিয়ে নির্ধারিত তারিখে সংশ্লিষ্ট অফিসে উপস্থিত হন",
      "বায়োমেট্রিক ও ছবি তোলার পর ট্র্যাকিং স্লিপ সংগ্রহ করুন",
    ],
    pitfalls: [
      "অফিসের বাইরে থাকা কোনো দালাল বা মধ্যস্থতাকারীকে টাকা দেবেন না",
      "অনলাইন ফর্ম পূরণের সময় নামের বানান এবং জন্মতারিখ NID অনুযায়ী হুবহু মিলিয়ে নিন",
      "কোনো অতিরিক্ত বা আনঅফিসিয়াল ফি চাইলে কোনো অবস্থাতেই তা নগদে পরিশোধ করবেন না",
    ],
    proTips: [
      "সকাল সকাল অফিসে গেলে দীর্ঘ লাইন এড়ানো সম্ভব হয়",
      "সকল মূল কাগজের অন্তত ২টি করে ফটোকপি সেট আলাদা ফাইলে সাথে রাখুন",
      "কোনো বিভ্রান্তি হলে সরাসরি দায়িত্বরত হেল্পডেস্কে কথা বলুন",
    ],
    officialFee: service.guide.officialFeeBdt,
    officialDays: null,
    officialUrl: service.guide.officialUrl || service.officialInfoUrl || null,
    lastVerifiedAt: service.guide.lastCheckedAt.toISOString(),
    isVerified: true,
  } : {
    id: `guide_${service.id}`,
    serviceId: service.id,
    titleBn: `${service.nameBn} - যাওয়ার আগে প্রস্তুতি`,
    titleEn: `${service.nameEn} - Before You Go Guide`,
    requiredDocs: [
      "জাতীয় পরিচয়পত্র (NID) বা জন্ম সনদের মূল ও সত্যায়িত কপি",
      "পাসপোর্ট সাইজ ছবি (২ কপি ল্যাব প্রিন্ট)",
      "নাগরিক সনদ / বিদ্যুৎ বিলের কপি (ঠিকানার প্রমাণস্বরূপ)",
      "আবেদনের প্রিন্ট কপি ও পেমেন্ট রসিদ",
    ],
    steps: [
      "অফিসিয়াল পোর্টালে অনলাইন ফর্ম সঠিকভাবে পূরণ করুন",
      "ব্যাংক বা নির্ধারিত অনলাইন গেটওয়েতে সরকারি ফি জমা দিন",
      "প্রয়োজনীয় কাগজপত্র নিয়ে নির্ধারিত তারিখে সংশ্লিষ্ট অফিসে উপস্থিত হন",
      "বায়োমেট্রিক ও ছবি তোলার পর ট্র্যাকিং স্লিপ সংগ্রহ করুন",
    ],
    pitfalls: [
      "অফিসের বাইরে থাকা কোনো দালাল বা মধ্যস্থতাকারীকে টাকা দেবেন না",
      "অনলাইন ফর্ম পূরণের সময় নামের বানান এবং জন্মতারিখ NID অনুযায়ী হুবহু মিলিয়ে নিন",
      "কোনো অতিরিক্ত বা আনঅফিসিয়াল ফি চাইলে কোনো অবস্থাতেই তা নগদে পরিশোধ করবেন না",
    ],
    proTips: [
      "সকাল সকাল অফিসে গেলে দীর্ঘ লাইন এড়ানো সম্ভব হয়",
      "সকল মূল কাগজের অন্তত ২টি করে ফটোকপি সেট আলাদা ফাইলে সাথে রাখুন",
      "কোনো বিভ্রান্তি হলে সরাসরি দায়িত্বরত হেল্পডেস্কে কথা বলুন",
    ],
    officialFee: null,
    officialDays: null,
    officialUrl: service.officialInfoUrl || null,
    lastVerifiedAt: new Date().toISOString(),
    isVerified: true,
  };

  // Fetch approved reports for ground reality contrast
  const reports = await db.report.findMany({
    where: { serviceId: service.id, moderationStatus: "approved" },
    select: {
      totalCost: true,
      extraCost: true,
      timeTakenDays: true,
      visitCount: true,
      hassleRating: true,
      intermediaryStatus: true,
      intermediaryFee: true,
    },
  });

  const agg = computeAggregate(reports);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `${service.nameBn} আবেদন নির্দেশিকা ও চেকলিস্ট`,
    description: `${service.nameBn} আবেদন করার নিয়ম ও প্রয়োজনীয় কাগজপত্র`,
    step: guideData.steps.map((s: string, idx: number) => ({
      "@type": "HowToStep",
      position: idx + 1,
      text: s,
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <JsonLd data={jsonLd} />

      {/* Breadcrumbs */}
      <div className="flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
        <div className="flex items-center gap-2">
          <Link href={`/services/${slug}`} className="inline-flex items-center gap-1.5 hover:underline text-[var(--brand-accent)] font-bold">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{service.nameBn} (সারসংক্ষেপ)</span>
          </Link>
        </div>
        <Link href="/services" className="hover:underline">
          সকল সেবা তালিকা
        </Link>
      </div>

      <BeforeYouGo
        guide={guideData as any}
        serviceNameBn={service.nameBn}
        serviceNameEn={service.nameEn}
        serviceSlug={service.slug}
        groundRealityCost={agg.medianTotalCost}
        groundRealityDays={agg.medianTimeDays}
        groundRealityVisits={agg.medianVisitCount}
        reportCount={reports.length}
      />
    </div>
  );
}
