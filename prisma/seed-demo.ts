// JHAMELA - DEVELOPMENT-ONLY demo data.
// ⚠️ NEVER run in production. AGENTS.md §15: "Do not seed fake community reports into production."
// This script inserts a small number of sample reports (clearly synthetic) so the aggregation,
// dalal signal, and report cards can be visually verified during development.
// All reports go through the SAME schema as real reports; they are simply pre-approved for demo.

import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("⚠️  Inserting DEVELOPMENT-ONLY demo reports (not for production)...");

  const services = await prisma.service.findMany({ select: { id: true, slug: true } });
  const locations = await prisma.location.findMany({ select: { id: true, slug: true } });
  if (services.length === 0 || locations.length === 0) {
    console.log("  Taxonomy not seeded. Run `bunx tsx prisma/seed.ts` first.");
    return;
  }
  const svc = (slug: string) => services.find((s) => s.slug === slug)?.id;
  const loc = (slug: string) => locations.find((l) => l.slug === slug)?.id;

  // Clear existing demo reports (identified by a marker in idempotencyKey)
  await prisma.report.deleteMany({ where: { idempotencyKey: { contains: "dev-demo" } } });

  type Demo = {
    serviceSlug: string; locationSlug: string;
    totalCost: number | null; extraCost: number | null;
    timeTakenDays: number | null; visitCount: number | null;
    intermediaryStatus: "yes" | "no" | "assisted_by_known_person" | "prefer_not_to_say";
    intermediaryFee?: number | null; selfServicePossible?: "yes" | "no" | "unsure" | null;
    hassleRating: number; experienceText?: string; daysAgo: number;
  };

  const demos: Demo[] = [
    // Passport renewal - Dhaka
    { serviceSlug: "passport-renewal", locationSlug: "dhaka-dhaka", totalCost: 4000, extraCost: 500, timeTakenDays: 14, visitCount: 2, intermediaryStatus: "yes", intermediaryFee: 1500, selfServicePossible: "yes", hassleRating: 4, experienceText: "অনলাইনে আবেদন করেছিলাম। আঙুলের ছাপ নেওয়ার জন্য দুবার যেতে হয়েছে।", daysAgo: 5 },
    { serviceSlug: "passport-renewal", locationSlug: "dhaka-dhaka", totalCost: 3500, extraCost: 0, timeTakenDays: 21, visitCount: 3, intermediaryStatus: "no", hassleRating: 3, experienceText: "নিজেই করেছি। সময় লেগেছে তবে ঝামেলা কম।", daysAgo: 12 },
    { serviceSlug: "passport-renewal", locationSlug: "dhaka-dhaka", totalCost: 6000, extraCost: 1000, timeTakenDays: 7, visitCount: 1, intermediaryStatus: "yes", intermediaryFee: 2000, selfServicePossible: "no", hassleRating: 2, experienceText: "দালাল দিয়ে করিয়েছি। দ্রুত হয়েছে কিন্তু খরচ বেশি।", daysAgo: 20 },
    { serviceSlug: "passport-renewal", locationSlug: "chattogram-chattogram", totalCost: 4500, extraCost: 300, timeTakenDays: 18, visitCount: 2, intermediaryStatus: "assisted_by_known_person", hassleRating: 3, daysAgo: 8 },
    { serviceSlug: "passport-renewal", locationSlug: "sylhet-sylhet", totalCost: 4000, extraCost: 0, timeTakenDays: 30, visitCount: 4, intermediaryStatus: "no", hassleRating: 4, experienceText: "দূরত্বের কারণে একাধিকবার যেতে হয়েছে।", daysAgo: 25 },
    { serviceSlug: "passport-renewal", locationSlug: "dhaka-gazipur", totalCost: 3800, extraCost: 200, timeTakenDays: 16, visitCount: 2, intermediaryStatus: "prefer_not_to_say", hassleRating: 3, daysAgo: 15 },
    // NID correction
    { serviceSlug: "nid-correction", locationSlug: "dhaka-dhaka", totalCost: 500, extraCost: 200, timeTakenDays: 30, visitCount: 3, intermediaryStatus: "yes", intermediaryFee: 800, selfServicePossible: "yes", hassleRating: 4, experienceText: "নাম সংশোধনের জন্য আবেদন। দালাল লেগেছিল, নাহলে আরও সময় লাগত।", daysAgo: 6 },
    { serviceSlug: "nid-correction", locationSlug: "dhaka-dhaka", totalCost: 300, extraCost: 0, timeTakenDays: 45, visitCount: 4, intermediaryStatus: "no", hassleRating: 5, experienceText: "নিজে করতে গিয়ে অনেক কষ্ট হয়েছে। কাগজপত্র বারবার চাইল।", daysAgo: 18 },
    { serviceSlug: "nid-correction", locationSlug: "rajshahi-rajshahi", totalCost: 400, extraCost: 100, timeTakenDays: 25, visitCount: 2, intermediaryStatus: "no", hassleRating: 3, daysAgo: 30 },
    // Birth certificate
    { serviceSlug: "birth-certificate-copy", locationSlug: "dhaka-dhaka", totalCost: 200, extraCost: 50, timeTakenDays: 7, visitCount: 1, intermediaryStatus: "no", hassleRating: 2, experienceText: "অনলাইনে আবেদন করে সহজেই পেয়েছি।", daysAgo: 3 },
    { serviceSlug: "birth-certificate-copy", locationSlug: "khulna-khulna", totalCost: 300, extraCost: 100, timeTakenDays: 14, visitCount: 2, intermediaryStatus: "yes", intermediaryFee: 500, selfServicePossible: "yes", hassleRating: 3, daysAgo: 11 },
    // Driving licence
    { serviceSlug: "driving-licence-new", locationSlug: "dhaka-dhaka", totalCost: 3500, extraCost: 1000, timeTakenDays: 90, visitCount: 5, intermediaryStatus: "yes", intermediaryFee: 2500, selfServicePossible: "no", hassleRating: 5, experienceText: "প্রায় তিন মাস লেগেছে। দালাল ছাড়া অসম্ভব বলা যায়।", daysAgo: 40 },
    { serviceSlug: "driving-licence-new", locationSlug: "chattogram-chattogram", totalCost: 3000, extraCost: 500, timeTakenDays: 75, visitCount: 4, intermediaryStatus: "yes", intermediaryFee: 1500, selfServicePossible: "unsure", hassleRating: 4, daysAgo: 22 },
    // Trade licence
    { serviceSlug: "trade-licence-new", locationSlug: "dhaka-dhaka", totalCost: 5000, extraCost: 1500, timeTakenDays: 15, visitCount: 3, intermediaryStatus: "assisted_by_known_person", hassleRating: 3, experienceText: "পরিচিত একজন সাহায্য করেছেন। সিটি কর্পোরেশনে করতে হয়েছে।", daysAgo: 9 },
    // Police clearance
    { serviceSlug: "police-clearance-certificate", locationSlug: "dhaka-dhaka", totalCost: 1000, extraCost: 500, timeTakenDays: 21, visitCount: 2, intermediaryStatus: "no", hassleRating: 3, experienceText: "অনলাইনে আবেদন, পরে পুলিশ স্টেশনে গিয়ে ভেরিফিকেশন।", daysAgo: 7 },
    { serviceSlug: "police-clearance-certificate", locationSlug: "dhaka-dhaka", totalCost: 1500, extraCost: 700, timeTakenDays: 10, visitCount: 1, intermediaryStatus: "yes", intermediaryFee: 1000, selfServicePossible: "yes", hassleRating: 2, daysAgo: 14 },
    // Land mutation
    { serviceSlug: "land-mutation", locationSlug: "khulna-khulna", totalCost: 8000, extraCost: 3000, timeTakenDays: 180, visitCount: 8, intermediaryStatus: "yes", intermediaryFee: 5000, selfServicePossible: "no", hassleRating: 5, experienceText: "ভূমি অফিসে অনেক বার যেতে হয়েছে। কাগজপত্র জটিল।", daysAgo: 50 },
    { serviceSlug: "land-mutation", locationSlug: "rajshahi-rajshahi", totalCost: 6000, extraCost: 1500, timeTakenDays: 120, visitCount: 6, intermediaryStatus: "yes", intermediaryFee: 3000, selfServicePossible: "no", hassleRating: 5, daysAgo: 35 },
    // Inheritance certificate
    { serviceSlug: "inheritance-certificate", locationSlug: "dhaka-dhaka", totalCost: 2000, extraCost: 800, timeTakenDays: 45, visitCount: 4, intermediaryStatus: "yes", intermediaryFee: 1500, selfServicePossible: "no", hassleRating: 4, daysAgo: 16 },
    // Trade licence renewal
    { serviceSlug: "trade-licence-renewal", locationSlug: "dhaka-dhaka", totalCost: 2500, extraCost: 500, timeTakenDays: 7, visitCount: 2, intermediaryStatus: "no", hassleRating: 2, experienceText: "অনলাইনে রিনিউ করা যায়। সহজ ছিল।", daysAgo: 5 },
  ];

  let count = 0;
  for (const d of demos) {
    const serviceId = svc(d.serviceSlug);
    const locationId = loc(d.locationSlug);
    if (!serviceId || !locationId) {
      console.warn(`  ⚠ missing service/location for ${d.serviceSlug} / ${d.locationSlug}`);
      continue;
    }
    const submittedAt = new Date(Date.now() - d.daysAgo * 24 * 60 * 60 * 1000);
    await prisma.report.create({
      data: {
        serviceId, locationId,
        totalCost: d.totalCost, extraCost: d.extraCost ?? null,
        timeTakenDays: d.timeTakenDays, visitCount: d.visitCount,
        intermediaryStatus: d.intermediaryStatus,
        intermediaryFee: d.intermediaryFee ?? null,
        selfServicePossible: d.selfServicePossible ?? null,
        hassleRating: d.hassleRating,
        experienceText: d.experienceText ?? null,
        evidenceAttached: false,
        moderationStatus: "approved", // pre-approved for dev demo
        riskScore: 0,
        riskFlags: "[]",
        dedupHash: `dev-demo-${d.serviceSlug}-${d.locationSlug}-${count}`,
        clientIpHash: "dev-demo",
        idempotencyKey: `dev-demo-${count}-${Date.now()}`,
        submittedAt,
        moderatedAt: submittedAt,
      },
    });
    count++;
  }
  console.log(`  ✓ Inserted ${count} dev demo reports (pre-approved, clearly marked dev-demo).`);
  console.log("  ⚠ This script is DEVELOPMENT-ONLY. Do NOT run in production.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
