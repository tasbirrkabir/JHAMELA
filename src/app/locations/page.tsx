import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { MapPin, ArrowRight, Building2, Map as MapIcon } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সকল এলাকা ও জেলা ডিরেক্টরি - JHAMELA Locations",
  description: "বাংলাদেশের ৮টি বিভাগ ও ৬৪টি জেলার সেবা ও নাগরিক অভিজ্ঞতার পূর্ণাঙ্গ ভৌগোলিক ডিরেক্টরি।",
  openGraph: {
    title: "এলাকা ও জেলা ডিরেক্টরি | JHAMELA Locations",
    description: "বিভাগ ও জেলা অনুযায়ী নাগরিক অভিজ্ঞতা ও রিপোর্ট ব্রাউজ করুন।",
    url: "https://jhamela-gules.vercel.app/locations",
  },
};

export default async function LocationsIndexPage() {
  const divisions = await db.division.findMany({
    where: { active: true },
    include: {
      districts: {
        where: { active: true },
        include: {
          _count: {
            select: { upazilas: true },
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
          <MapPin className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>প্রশাসনিক ভূগোল</span>
        </div>
        <h1 className="font-display-bn text-3xl md:text-4xl font-black text-[var(--fg-primary)]">
          বিভাগ ও জেলা ডিরেক্টরি
        </h1>
        <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-2xl">
          বাংলাদেশের ৮টি বিভাগ, ৬৪টি জেলা এবং প্রায় ৫০০টি উপজেলার নাগরিক সেবা ইনটেলিজেন্স ও বাস্তব অভিজ্ঞতা।
        </p>
      </div>

      {/* Map CTA */}
      <div className="brutal-card p-5 bg-[var(--brand-primary)] text-white border-brutal shadow-hard flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded bg-white/10 border border-white/20">
            <MapIcon className="h-6 w-6 text-[var(--brand-accent)]" />
          </div>
          <div>
            <h3 className="font-display-bn text-lg font-bold">ইন্টারেক্টিভ বাংলাদেশ ম্যাপ দেখুন</h3>
            <p className="font-body-bn text-xs text-white/80">
              ম্যাপে ক্লিক করে যেকোনো বিভাগ ও জেলার স্কোর ও রিপোর্ট অন্বেষণ করুন।
            </p>
          </div>
        </div>
        <Link
          href="/map"
          className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white shadow-hard-sm shrink-0 flex items-center gap-1.5"
        >
          <span>ম্যাপ ওপেন করুন</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Divisions & Districts Grid */}
      <div className="space-y-8">
        {divisions.map((division) => (
          <section key={division.id} className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[var(--border-strong)]/30 pb-2">
              <Link
                href={`/locations/${division.slug}`}
                className="font-display-bn text-2xl font-bold text-[var(--fg-primary)] hover:text-[var(--brand-accent)] inline-flex items-center gap-2"
              >
                <Building2 className="h-5 w-5 text-[var(--brand-accent)]" />
                <span>{division.nameBn} বিভাগ</span>
                <span className="font-latin text-xs font-normal text-[var(--fg-muted)]">({division.nameEn})</span>
              </Link>
              <Link
                href={`/locations/${division.slug}`}
                className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline"
              >
                বিভাগীয় পেজ →
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              {division.districts.map((district) => {
                // Short district slug e.g. "naogaon" instead of "rajshahi-naogaon"
                const shortDistrictSlug = district.slug.startsWith(`${division.slug}-`)
                  ? district.slug.replace(`${division.slug}-`, "")
                  : district.slug;

                return (
                  <Link
                    key={district.id}
                    href={`/locations/${division.slug}/${shortDistrictSlug}`}
                    className="brutal-card-sm p-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-muted-surface)] transition-transform hover:-translate-y-0.5 flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
                        {district.nameBn} জেলা
                      </h4>
                      <span className="font-latin text-xs text-[var(--fg-muted)]">
                        {district.nameEn}
                      </span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-xs font-body-bn text-[var(--fg-muted)]">
                      <span>{district._count.upazilas}টি উপজেলা</span>
                      <ArrowRight className="h-3 w-3 text-[var(--brand-accent)]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
