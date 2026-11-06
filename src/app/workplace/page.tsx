import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { WorkplaceSearch } from "@/components/jhamela/workplace/workplace-search";
import {
  AlertTriangle,
  Building2,
  Clock,
  ShieldCheck,
  Briefcase,
  PlusCircle,
} from "lucide-react";
import { getServerLocale } from "@/lib/server-locale";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "কর্মক্ষেত্র অভিজ্ঞতা ও অফিসের আসল খবর - ঝামেলা / JHAMELA",
  description:
    "চাকরিতে যোগ দেওয়ার বা অফার লেটার সাইন করার আগে অফিসের অভ্যন্তরীণ কাজের পরিবেশ, বেতন নিয়মিততা, বন্ড ফাঁদ ও ওভারটাইমের বাস্তব তথ্য জেনে নিন।",
};

export default async function WorkplacePage() {
  const locale = await getServerLocale();
  const isEn = locale === "en";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-6 sm:py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Hero Section */}
        <div className="bg-[var(--bg-surface)] border-[3px] border-black p-6 sm:p-8 rounded-lg shadow-[6px_6px_0px_#000] space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--brand-accent)] text-white text-xs font-black font-body-bn rounded shadow-[2px_2px_0px_#000]">
            <Building2 className="w-4 h-4" />
            <span>{isEn ? "New Feature • Workplace Intelligence" : "নতুন ফিচার • কর্মক্ষেত্র ইনটেলিজেন্স"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-display-bn text-[var(--fg-primary)] tracking-tight">
            {isEn ? "Know the workplace truth before joining." : "অফিসের আসল ঝামেলা জেনে নিন।"}
          </h1>

          <p className="text-base sm:text-lg font-medium font-body-bn text-[var(--fg-muted)] max-w-3xl leading-relaxed">
            {isEn
              ? "Interviewing or received a job offer? Discover realistic insights on salary timeliness, bond traps, and toxic leadership directly from verified former and current employee experiences."
              : "ইন্টারভিউ দিচ্ছেন বা অফার লেটার পেয়েছেন? সাইন করার আগেই জানুন ওই প্রতিষ্ঠানে বেতন নিয়মিত হয় কি না, অহেতুক বন্ডে আটকে রাখে কি না এবং কাজের পরিবেশ কেমন-সরাসরি প্রাক্তন কর্মীদের সত্য অভিজ্ঞতা থেকে।"}
          </p>

          {/* Quick Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="border-2 border-black p-3 rounded bg-amber-50 text-amber-950 font-body-bn text-xs sm:text-sm font-bold flex items-center gap-2 shadow-[2px_2px_0px_#000]">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{isEn ? "Salary Delay Track Record" : "বেতন বিলম্বের সত্য রেকর্ড"}</span>
            </div>
            <div className="border-2 border-black p-3 rounded bg-red-50 text-red-950 font-body-bn text-xs sm:text-sm font-bold flex items-center gap-2 shadow-[2px_2px_0px_#000]">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{isEn ? "Bond & Cheque Trap Warning" : "বন্ড ও ব্ল্যাংক চেক ফাঁদ সতর্কতা"}</span>
            </div>
            <div className="border-2 border-black p-3 rounded bg-emerald-50 text-emerald-950 font-body-bn text-xs sm:text-sm font-bold flex items-center gap-2 shadow-[2px_2px_0px_#000]">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{isEn ? "100% Anonymous & Accountless" : "১০০% বেনামী ও অ্যাকাউন্টবিহীন"}</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-3 flex flex-wrap gap-3">
            <Link
              href="/workplace/submit"
              className="px-5 py-3 bg-[var(--brand-primary)] text-white font-black font-body-bn text-sm sm:text-base border-[2.5px] border-black rounded-lg shadow-[3px_3px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_#000] transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isEn ? "Share your experience (Why I Quit)" : "আপনার অভিজ্ঞতা জানান (কেন চাকরি ছেড়েছেন)"}</span>
            </Link>
          </div>
        </div>

        {/* Directory & Search Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b-2 border-black pb-2">
            <h2 className="text-xl sm:text-2xl font-black font-display-bn flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[var(--brand-primary)]" />
              <span>{isEn ? "Search Organization" : "প্রতিষ্ঠান অনুসন্ধান করুন"}</span>
            </h2>
            <span className="text-xs font-bold text-[var(--fg-muted)] font-mono">
              Workplace Directory
            </span>
          </div>

          <WorkplaceSearch />
        </div>
      </div>
    </div>
  );
}
