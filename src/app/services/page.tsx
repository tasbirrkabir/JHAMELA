import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Briefcase, ArrowRight } from "lucide-react";
import { getServerLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সকল সরকারি ও নাগরিক সেবা তালিকা - JHAMELA Services",
  description: "পাসপোর্ট, ড্রাইভিং লাইসেন্স, জাতীয় পরিচয়পত্র, জন্ম নিবন্ধনসহ বাংলাদেশের সকল সরকারি ও নাগরিক সেবার তালিকা এবং বাস্তব অভিজ্ঞতা।",
};

export default async function ServicesIndexPage() {
  const locale = await getServerLocale();
  const isEn = locale === "en";

  const categories = await db.category.findMany({
    where: { active: true },
    include: {
      services: {
        where: { active: true },
        include: {
          _count: {
            select: {
              reports: {
                where: { moderationStatus: "approved" },
              },
            },
          },
        },
        orderBy: { nameBn: "asc" },
      },
    },
    orderBy: { nameBn: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-canvas)] text-xs font-bold font-body-bn">
          <Briefcase className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
          <span>{isEn ? "Service Directory" : "সেবা ডিরেক্টরি"}</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          {isEn ? "Public & Citizen Services Directory" : "নাগরিক সেবা তালিকা"}
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          {isEn
            ? "Explore official procedures, realistic expenses, broker involvement, and timelines for public services."
            : "পাসপোর্ট, জাতীয় পরিচয়পত্র, ড্রাইভিং লাইসেন্সসহ বিভিন্ন সরকারি ও নাগরিক সেবার অফিসিয়াল নিয়ম ও বাস্তব অভিজ্ঞতার চিত্র।"}
        </p>
      </div>

      {/* Services Grouped by Category */}
      <div className="space-y-8">
        {categories.map((cat) => (
          <section key={cat.id} className="space-y-3">
            <div className="flex items-center justify-between border-b-2 border-brutal pb-2">
              <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                {isEn ? cat.nameEn : cat.nameBn}
              </h2>
              <Link
                href={`/categories/${cat.slug}`}
                className="text-xs font-bold font-body-bn text-[var(--brand-accent)] hover:underline flex items-center gap-1"
              >
                <span>{isEn ? "View all in category" : "বিভাগের সব দেখুন"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {cat.services.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/services/${svc.slug}`}
                  className="brutal-card-sm p-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
                      {isEn ? svc.nameEn : svc.nameBn}
                    </h3>
                    <p className="font-latin text-xs text-[var(--fg-muted)]">
                      {isEn ? svc.nameBn : svc.nameEn}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                    <span>
                      {isEn ? `${svc._count.reports} reports` : `${svc._count.reports}টি রিপোর্ট`}
                    </span>
                    <span className="font-bold text-[var(--brand-accent)] flex items-center gap-1">
                      {isEn ? "Insights" : "ইনটেলিজেন্স"} <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
