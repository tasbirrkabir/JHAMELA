"use client";

import React, { useState } from "react";
import {
  ThumbsUp,
  AlertCircle,
  Clock,
  Briefcase,
  FileText,
  Lightbulb,
  CheckCircle,
} from "lucide-react";
import type { GatedStoryDTO } from "@/lib/workplace-aggregation";
import {
  formatDepartmentBn,
  formatDepartmentEn,
  formatReasonBn,
  formatReasonEn,
  formatTenureBn,
  formatTenureEn,
} from "@/lib/telegram-workplace";
import { useLocale } from "@/components/locale-provider";

interface ExitStoryCardProps {
  story: GatedStoryDTO;
}

export function ExitStoryCard({ story }: ExitStoryCardProps) {
  const { locale } = useLocale();
  const isEn = locale === "en";
  const [affirmed, setAffirmed] = useState(false);
  const [count, setCount] = useState(story.sameExperienceCount);
  const [loading, setLoading] = useState(false);

  const handleAffirm = async () => {
    if (affirmed || loading) return;
    setLoading(true);
    // Optimistic update
    setCount((prev) => prev + 1);
    setAffirmed(true);

    try {
      const res = await fetch(`/api/workplace/reports/${story.id}/affirm`, {
        method: "POST",
      });
      const data = await res.json().catch(() => null);
      if (data?.count !== undefined) {
        setCount(data.count);
      }
    } catch {
      // Keep optimistic
    } finally {
      setLoading(false);
    }
  };

  const statusLabel = isEn
    ? story.employmentStatus === "former"
      ? "Former Employee"
      : "Current Employee"
    : story.employmentStatus === "former"
    ? "প্রাক্তন কর্মী"
    : "বর্তমান কর্মী";

  const tenureLabel = isEn
    ? formatTenureEn(story.tenureRange)
    : formatTenureBn(story.tenureRange);

  const deptLabel = isEn
    ? formatDepartmentEn(story.department)
    : formatDepartmentBn(story.department);

  const reasonLabel = isEn
    ? formatReasonEn(story.primaryReason)
    : formatReasonBn(story.primaryReason);

  return (
    <div className="bg-[var(--bg-surface)] border-[2.5px] border-black p-5 rounded-lg shadow-[4px_4px_0px_#000] space-y-4 transition-transform hover:-translate-y-0.5">
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 bg-black text-white text-xs font-bold font-body-bn rounded">
            {deptLabel}
          </span>
          <span className="text-xs font-semibold text-[var(--fg-muted)] font-body-bn">
            {statusLabel} • {tenureLabel}
          </span>
        </div>

        <span className="text-xs font-bold bg-red-100 text-red-900 border border-red-300 px-2.5 py-0.5 rounded font-body-bn">
          {isEn ? "Primary reason:" : "মূল কারণ:"} {reasonLabel}
        </span>
      </div>

      {/* Red-Flag Badges */}
      <div className="flex flex-wrap gap-1.5 text-[11px] font-bold font-body-bn">
        {story.salaryDelayed && (
          <span className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.5 rounded flex items-center gap-1">
            <Clock className="w-3 h-3 text-red-600" /> {isEn ? "Salary Delay" : "বেতন বিলম্ব"}
          </span>
        )}
        {story.bondOrCheckRequired && (
          <span className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.5 rounded flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-red-600" /> {isEn ? "Bond / Cheque Trap" : "বন্ড / চেক বাধ্যবাধকতা"}
          </span>
        )}
        {story.forcedUnpaidOvertime && (
          <span className="bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded flex items-center gap-1">
            <Briefcase className="w-3 h-3 text-amber-600" /> {isEn ? "Unpaid Overtime" : "অবৈতনিক ওভারটাইম"}
          </span>
        )}
        {story.releaseLetterDisputed && (
          <span className="bg-zinc-100 text-zinc-900 border border-zinc-300 px-2 py-0.5 rounded flex items-center gap-1">
            <FileText className="w-3 h-3 text-zinc-600" /> {isEn ? "Disputed Release Letter" : "রিলিজ লেটার বিরোধ"}
          </span>
        )}
      </div>

      {/* Narrative Quote */}
      <div className="text-sm font-medium font-body-bn leading-relaxed text-[var(--fg-primary)] whitespace-pre-line bg-[var(--bg-canvas)] p-3.5 rounded border border-black/10">
        "{story.whatHappened}"
      </div>

      {/* "Wish I Knew" Advice Box */}
      {story.wishIKnew && (
        <div className="bg-emerald-50 border border-emerald-300 p-3 rounded text-xs font-body-bn text-emerald-950 flex items-start gap-2">
          <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">
              {isEn ? "Advice for future applicants:" : "ভবিষ্যতে যারা আবেদন করবেন তাদের জন্য পরামর্শ:"}
            </strong>{" "}
            {story.wishIKnew}
          </div>
        </div>
      )}

      {/* Footer Reaction Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-black/10">
        <button
          type="button"
          onClick={handleAffirm}
          disabled={affirmed || loading}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold font-body-bn border border-black transition-all shadow-[2px_2px_0px_#000] active:translate-y-0.5 ${
            affirmed
              ? "bg-emerald-100 text-emerald-900 border-emerald-600"
              : "bg-white hover:bg-zinc-100 text-zinc-900"
          }`}
        >
          {affirmed ? (
            <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />
          ) : (
            <ThumbsUp className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
          )}
          <span>
            {affirmed
              ? isEn
                ? "Affirmed"
                : "সমর্থন দেওয়া হয়েছে"
              : isEn
              ? "This happened to me too"
              : "আমিও এর শিকার (This happened to me too)"}
          </span>
          <span className="ml-1 bg-black text-white px-1.5 py-0.2 rounded font-mono text-[10px]">
            {count}
          </span>
        </button>

        <span className="text-[11px] font-semibold text-[var(--fg-muted)] font-mono">
          {new Date(story.submittedAt).toLocaleDateString(isEn ? "en-US" : "bn-BD")}
        </span>
      </div>
    </div>
  );
}
