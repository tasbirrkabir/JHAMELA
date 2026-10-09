"use client";

import * as React from "react";
import type { ServiceGuideDTO } from "@/lib/types";
import { formatBdt, toBnDigits } from "@/components/jhamela/ui-primitives";
import { BookmarkButton } from "@/components/jhamela/bookmark-button";
import { ShareButton } from "@/components/jhamela/share-modal";
import { HelpfulVote } from "@/components/jhamela/helpful-vote";
import {
  FileText, CheckSquare, Square, AlertTriangle, Lightbulb, Clock, Banknote,
  ExternalLink, ShieldCheck, ArrowRight, BookOpen, Layers
} from "lucide-react";
import Link from "next/link";

interface BeforeYouGoProps {
  guide: ServiceGuideDTO;
  serviceNameBn: string;
  serviceNameEn: string;
  serviceSlug: string;
  groundRealityCost?: number | null;
  groundRealityDays?: number | null;
  groundRealityVisits?: number | null;
  reportCount?: number;
}

export function BeforeYouGo({
  guide,
  serviceNameBn,
  serviceNameEn,
  serviceSlug,
  groundRealityCost,
  groundRealityDays,
  groundRealityVisits,
  reportCount = 0,
}: BeforeYouGoProps) {
  // Local state for interactive checklist
  const [checkedDocs, setCheckedDocs] = React.useState<Record<number, boolean>>({});

  const toggleDoc = (index: number) => {
    setCheckedDocs((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/services/${serviceSlug}/guide`
    : `https://jhamela-gules.vercel.app/services/${serviceSlug}/guide`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="brutal-card p-6 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn">
            <BookOpen className="h-3.5 w-3.5" />
            <span>যাওয়ার আগে প্রস্তুতি গাইড</span>
          </div>

          <div className="flex items-center gap-2">
            <BookmarkButton
              item={{
                id: guide.id,
                type: "guide",
                title: `${serviceNameBn} — প্রস্তুতি ও নিয়ম গাইড`,
                subtitle: `অফিসিয়াল নিয়ম ও বাস্তব অভিজ্ঞতার তুলনা`,
                url: `/services/${serviceSlug}/guide`,
                serviceSlug: serviceSlug,
              }}
            />
            <ShareButton
              title={`${serviceNameBn} — যাওয়ার আগে প্রস্তুতি গাইড`}
              text={`কাজ করতে যাওয়ার আগে জেনে নিন ${serviceNameBn}-এর প্রয়োজনীয় কাগজপত্র, অফিসিয়াল ফি ও বাস্তব খরচের চিত্র।`}
              url={shareUrl}
            />
          </div>
        </div>

        <h1 className="font-display-bn text-2xl sm:text-4xl font-black">
          {serviceNameBn} — কী কী লাগবে ও করণীয়
        </h1>
        <p className="font-latin text-xs sm:text-sm text-white/70">
          Before You Go Guide & Checklist: {serviceNameEn}
        </p>
      </div>

      {/* Official vs Ground Reality Contrast Grid */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)]/30 pb-3">
          <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)] flex items-center gap-2">
            <Layers className="h-5 w-5 text-[var(--brand-accent)]" />
            <span>অফিসিয়াল নিয়ম বনাম বাস্তব অভিজ্ঞতা</span>
          </h2>
          <span className="font-body-bn text-xs text-[var(--fg-muted)]">
            {reportCount > 0 ? `${toBnDigits(reportCount)}টি রিপোর্ট থেকে সংগৃহীত` : "প্রাথমিক গাইড"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-body-bn text-xs">
          {/* Official Box */}
          <div className="p-4 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--state-success)] uppercase">
              <ShieldCheck className="h-4 w-4" />
              <span>অফিসিয়াল সরকারি নিয়ম</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center border-b border-[var(--border-strong)]/20 pb-1.5">
                <span className="text-[var(--fg-muted)]">নির্ধারিত সরকারি ফি:</span>
                <span className="font-latin text-sm font-bold text-[var(--fg-primary)]">
                  {guide.officialFee ? `৳${toBnDigits(guide.officialFee)}` : "অফিসিয়ালি ফ্রি / পরিবর্তনশীল"}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--border-strong)]/20 pb-1.5">
                <span className="text-[var(--fg-muted)]">নির্ধারিত সময়সীমা:</span>
                <span className="font-latin text-sm font-bold text-[var(--fg-primary)]">
                  {guide.officialDays ? `${toBnDigits(guide.officialDays)} দিন` : "উল্লেখ নেই"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--fg-muted)]">দালাল প্রয়োজন:</span>
                <span className="font-bold text-[var(--state-success)]">কখনোই নয়</span>
              </div>
            </div>
          </div>

          {/* Ground Reality Box */}
          <div className="p-4 bg-[var(--bg-muted-surface)] border-2 border-[var(--brand-accent)] rounded-lg space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-accent)] uppercase">
              <AlertTriangle className="h-4 w-4" />
              <span>মাঠপর্যায়ের বাস্তব চিত্র</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center border-b border-[var(--border-strong)]/20 pb-1.5">
                <span className="text-[var(--fg-muted)]">নাগরিকদের গড় খরচ:</span>
                <span className="font-latin text-sm font-bold text-[var(--brand-accent)]">
                  {groundRealityCost ? `৳${toBnDigits(groundRealityCost)}` : "তথ্য সংগ্রহ চলছে"}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-[var(--border-strong)]/20 pb-1.5">
                <span className="text-[var(--fg-muted)]">প্রকৃত গড় সময়:</span>
                <span className="font-latin text-sm font-bold">
                  {groundRealityDays ? `${toBnDigits(groundRealityDays)} দিন` : "তথ্য সংগ্রহ চলছে"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--fg-muted)]">গড় দপ্তর ভ্রমণ:</span>
                <span className="font-latin font-bold">
                  {groundRealityVisits ? `${toBnDigits(groundRealityVisits)} বার` : "তথ্য সংগ্রহ চলছে"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Document Checklist */}
      {guide.requiredDocs && guide.requiredDocs.length > 0 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-strong)]/30 pb-3">
            <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)] flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-[var(--state-success)]" />
              <span>প্রয়োজনীয় কাগজপত্রের চেকলিস্ট</span>
            </h2>
            <span className="text-xs font-body-bn text-[var(--fg-muted)]">
              ক্লিক করে টিক চিহ্ন দিন
            </span>
          </div>

          <div className="space-y-2">
            {guide.requiredDocs.map((doc, idx) => {
              const isChecked = !!checkedDocs[idx];
              return (
                <div
                  key={idx}
                  onClick={() => toggleDoc(idx)}
                  className={`p-3 border-2 rounded-md cursor-pointer flex items-center gap-3 transition-colors ${
                    isChecked
                      ? "bg-[var(--state-success)]/10 border-[var(--state-success)] text-[var(--fg-primary)] line-through opacity-80"
                      : "bg-[var(--bg-canvas)] border-[var(--border-strong)]/40 hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="shrink-0 text-[var(--brand-accent)]">
                    {isChecked ? (
                      <CheckSquare className="h-5 w-5 text-[var(--state-success)]" />
                    ) : (
                      <Square className="h-5 w-5 text-[var(--fg-muted)]" />
                    )}
                  </div>
                  <span className="font-body-bn text-xs sm:text-sm font-semibold">{doc}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step-by-Step Official Workflow */}
      {guide.steps && guide.steps.length > 0 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
          <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)] flex items-center gap-2 border-b border-[var(--border-strong)]/30 pb-3">
            <FileText className="h-5 w-5 text-[var(--brand-primary)]" />
            <span>ধাপে ধাপে সরকারি আবেদন প্রক্রিয়া</span>
          </h2>

          <div className="space-y-3 font-body-bn">
            {guide.steps.map((step, idx) => (
              <div key={idx} className="flex gap-3 items-start p-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)]/40 rounded-lg">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-white text-xs font-bold font-latin">
                  {idx + 1}
                </span>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--fg-primary)] pt-0.5">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pitfalls and Common Traps */}
      {guide.pitfalls && guide.pitfalls.length > 0 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
          <h2 className="font-display-bn text-xl font-bold text-[var(--state-danger)] flex items-center gap-2 border-b border-[var(--border-strong)]/30 pb-3">
            <AlertTriangle className="h-5 w-5 text-[var(--state-danger)]" />
            <span>সাধারণ ফাঁদ ও যে বিষয়গুলোতে সাবধান থাকবেন</span>
          </h2>

          <div className="space-y-2.5 font-body-bn">
            {guide.pitfalls.map((pitfall, idx) => (
              <div key={idx} className="p-3 bg-[var(--state-danger)]/10 border-l-4 border-[var(--state-danger)] text-xs sm:text-sm leading-relaxed">
                {pitfall}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pro Tips */}
      {guide.proTips && guide.proTips.length > 0 && (
        <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
          <h2 className="font-display-bn text-xl font-bold text-[var(--brand-accent)] flex items-center gap-2 border-b border-[var(--border-strong)]/30 pb-3">
            <Lightbulb className="h-5 w-5 text-[var(--brand-accent)]" />
            <span>প্রয়োজনীয় টিপস ও করণীয়</span>
          </h2>

          <div className="space-y-2.5 font-body-bn">
            {guide.proTips.map((tip, idx) => (
              <div key={idx} className="p-3 bg-[var(--brand-accent)]/10 border-l-4 border-[var(--brand-accent)] text-xs sm:text-sm leading-relaxed">
                {tip}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Official External Link */}
      {guide.officialUrl && (
        <div className="p-4 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="font-body-bn text-xs font-bold text-[var(--fg-primary)] block">
              অফিসিয়াল সরকারি পোর্টাল
            </span>
            <span className="font-latin text-[11px] text-[var(--fg-muted)] block truncate max-w-md">
              {guide.officialUrl}
            </span>
          </div>
          <a
            href={guide.officialUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="brutal-btn px-4 py-2 bg-[var(--brand-primary)] text-white text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            <span>সরকারি সাইটে যান</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Helpful Vote Widget (Feature 7) */}
      <HelpfulVote targetType="guide" targetId={guide.id} />

      {/* CTA: Report your own experience */}
      <div className="brutal-card p-6 bg-[var(--bg-muted-surface)] border-brutal shadow-hard flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
            এই সেবার কাজ শেষ করেছেন?
          </h3>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            আপনার অভিজ্ঞতা ও খরচের পরিমাণ জানিয়ে অন্যদের সঠিক তথ্য জানতে সাহায্য করুন।
          </p>
        </div>
        <Link
          href={`/share?service=${serviceSlug}`}
          className="brutal-btn bg-[var(--brand-accent)] px-5 py-2.5 text-xs font-bold font-body-bn text-white shadow-hard-sm shrink-0 flex items-center gap-1.5"
        >
          <span>নিজের অভিজ্ঞতা জানান</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
