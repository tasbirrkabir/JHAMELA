import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Briefcase, ArrowRight, FileText, Tag } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সকল সরকারি ও নাগরিক সেবা তালিকা — JHAMELA Services",
  description: "পাসপোর্ট, ড্রাইভিং লাইসেন্স, জাতীয় পরিচয়পত্র, জন্ম নিবন্ধনসহ বাংলাদেশের সকল সরকারি ও নাগরিক সেবার তালিকা এবং বাস্তব অভিজ্ঞতা।",
  openGraph: {
    title: "সেবা ডিরেক্টরি | JHAMELA Services Directory",
    description: "বাংলাদেশের সকল সেবা নিয়ে কমিউনিটি রিপোর্ট ও ঝামেলা স্কোর দেখুন।",
    url: "https://jhamela-gules.vercel.app/services",
  },
};

export default async function ServicesIndexPage() {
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
          <span>সেবা ডিরেক্টরি</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          নাগরিক সেবা তালিকা
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          যেকোনো সেবা নিতে যাওয়ার আগেই জেনে নিন সরকারি নিয়ম, কমিউনিটি-রিপোর্টেড গড় খরচ, সময় এবং দালালের উপস্থিতি।
        </p>
      </div>

      {/* Categories & Services Grid */}
      <div className="space-y-8">
        {categories.map((cat) => (
          <section key={cat.id} className="space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[var(--border-strong)]/30 pb-2">
              <Link
                href={`/categories/${cat.slug}`}
                className="font-display-bn text-2xl font-bold text-[var(--fg-primary)] hover:text-[var(--brand-accent)] inline-flex items-center gap-2"
              >
                <span>{cat.nameBn}</span>
                <span className="font-latin text-xs font-normal text-[var(--fg-muted)]">({cat.nameEn})</span>
              </Link>
              <Link
                href={`/categories/${cat.slug}`}
                className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline"
              >
                ক্যাটাগরি পেজ →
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
                      {svc.nameBn}
                    </h3>
                    <p className="font-latin text-xs text-[var(--fg-muted)]">
                      {svc.nameEn}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      <span>{svc._count.reports}টি রিপোর্ট</span>
                    </span>
                    <span className="font-bold text-[var(--brand-accent)] flex items-center gap-1">
                      বিস্তারিত <ArrowRight className="h-3 w-3" />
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
