import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Tag, ArrowRight } from "lucide-react";
import { getServerLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সকল সেবা ক্যাটাগরি - JHAMELA Categories",
  description: "পাসপোর্ট, জাতীয় পরিচয়পত্র, ড্রাইভিং লাইসেন্স, ভূমি সেবা, জন্ম নিবন্ধনসহ সকল সেবার ক্যাটাগরি ব্রাউজ করুন।",
};

export default async function CategoriesIndexPage() {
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
              reports: { where: { moderationStatus: "approved" } },
            },
          },
        },
      },
    },
    orderBy: { nameBn: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-canvas)] text-xs font-bold font-body-bn">
          <Tag className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>{isEn ? "Service Categories" : "সেবা বিভাগ"}</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          {isEn ? "All Service Categories" : "সকল সেবা ক্যাটাগরি"}
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          {isEn
            ? "Choose your service sector to explore verified citizen reports, costs, and experiences."
            : "আপনার প্রয়োজনীয় সেবার বিভাগ নির্বাচন করে বিস্তারিত তথ্য, রিপোর্ট ও অভিজ্ঞতা দেখুন।"}
        </p>
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {categories.map((cat) => {
          const totalReports = cat.services.reduce((sum, s) => sum + s._count.reports, 0);
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="brutal-card p-5 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 border-brutal shadow-hard-sm flex flex-col justify-between"
            >
              <div className="space-y-1">
                <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                  {isEn ? cat.nameEn : cat.nameBn}
                </h2>
                <p className="font-latin text-xs text-[var(--fg-muted)]">
                  {isEn ? cat.nameBn : cat.nameEn}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                <span>
                  {isEn
                    ? `${cat.services.length} services • ${totalReports} reports`
                    : `${cat.services.length}টি সেবা • ${totalReports}টি রিপোর্ট`}
                </span>
                <span className="font-bold text-[var(--brand-accent)] flex items-center gap-1">
                  {isEn ? "Browse" : "ব্রাউজ"} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
