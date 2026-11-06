"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  Briefcase,
  FileCheck,
  ShieldAlert,
  Building2,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import type { CompanyScorecardDTO } from "@/lib/workplace-aggregation";
import { formatReasonBn, formatReasonEn } from "@/lib/telegram-workplace";
import { useLocale } from "@/components/locale-provider";

interface CompanyScorecardProps {
  company: {
    slug: string;
    nameBn: string;
    nameEn: string;
    industry: string;
    city: string;
    websiteUrl?: string | null;
  };
  scorecard: CompanyScorecardDTO;
  isGated?: boolean;
  requiredCount?: number;
}

export function CompanyScorecard({
  company,
  scorecard,
  isGated = false,
  requiredCount = 3,
}: CompanyScorecardProps) {
  const { locale } = useLocale();
  const isEn = locale === "en";

  const hasSalaryDelay = scorecard.salaryDelayRate >= 25;
  const hasBondTrap = scorecard.bondTrapRate > 0;
  const hasOvertime = scorecard.overtimeRate >= 40;

  return (
    <div className="bg-[var(--bg-surface)] border-[3px] border-black p-5 sm:p-6 shadow-[5px_5px_0px_#000] rounded-lg space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-black/10 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase bg-black text-white font-mono">
              {company.industry}
            </span>
            <span className="text-xs font-bold text-[var(--fg-muted)]">
              📍 {company.city}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display-bn text-[var(--fg-primary)]">
            {isEn ? (company.nameEn || company.nameBn) : company.nameBn}
          </h1>
          <p className="text-sm font-semibold text-[var(--fg-muted)] font-mono">
            {isEn ? (company.nameBn !== company.nameEn ? company.nameBn : "") : company.nameEn}
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1">
          <div className="flex items-center gap-2 bg-[var(--brand-accent)]/10 border-2 border-black px-3 py-1.5 rounded shadow-[2px_2px_0px_#000]">
            <Building2 className="w-4 h-4 text-[var(--brand-accent)]" />
            <span className="text-sm font-black font-body-bn">
              {isEn
                ? `${scorecard.totalReports} experience report${scorecard.totalReports === 1 ? "" : "s"} submitted`
                : `${scorecard.totalReports}টি অভিজ্ঞতা জমা পড়েছে`}
            </span>
          </div>
          {company.websiteUrl && (
            <a
              href={company.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[var(--brand-primary)] hover:underline flex items-center gap-0.5"
            >
              {isEn ? "Official Website ↗" : "অফিসিয়াল ওয়েবসাইট ↗"}
            </a>
          )}
        </div>
      </div>

      {/* k-Anonymity Warning Banner if gated */}
      {isGated && (
        <div className="bg-amber-50 border-2 border-amber-600 p-3.5 rounded text-amber-900 text-xs sm:text-sm font-body-bn flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">
              {isEn ? "Privacy Protection Notice (k-Anonymity):" : "গোপনীয়তা সুরক্ষা নোটিশ (k-Anonymity):"}
            </strong>{" "}
            {isEn
              ? `To protect employee anonymity in small teams, individual story narratives remain private until at least ${requiredCount} independent experiences are submitted. Aggregated metrics are shown below.`
              : `ক্ষুদ্র টিমে কর্মীদের গোপনীয়তা রক্ষার্থে কমপক্ষে ${requiredCount}টি স্বাধীন অভিজ্ঞতা জমা না হওয়া পর্যন্ত বিস্তারিত গল্প লুকানো থাকে। বর্তমানে সংগৃহীত ডেটা নিচে দেখানো হচ্ছে।`}
          </div>
        </div>
      )}

      {/* Friction Scorecard Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Metric 1: Salary Timeliness */}
        <div
          className={`border-2 border-black p-3.5 rounded shadow-[3px_3px_0px_#000] ${
            hasSalaryDelay ? "bg-red-50 text-red-950" : "bg-emerald-50 text-emerald-950"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold font-body-bn text-[var(--fg-muted)]">
              {isEn ? "Salary Delay Rate" : "বেতন নিয়মিততা"}
            </span>
            <Clock className={`w-4 h-4 ${hasSalaryDelay ? "text-red-600" : "text-emerald-600"}`} />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono">
            {scorecard.salaryDelayRate}%
          </div>
          <p className="text-[11px] font-semibold mt-1 font-body-bn">
            {scorecard.salaryDelayRate > 0
              ? isEn
                ? `Avg delay: ${scorecard.avgSalaryDelayDays || 15}+ days`
                : `বিলম্ব: গড়ে ${scorecard.avgSalaryDelayDays || 15}+ দিন`
              : isEn
              ? "No delays reported"
              : "কোনো বিলম্ব রিপোর্ট হয়নি"}
          </p>
        </div>

        {/* Metric 2: Bond Trap Warning */}
        <div
          className={`border-2 border-black p-3.5 rounded shadow-[3px_3px_0px_#000] ${
            hasBondTrap ? "bg-red-50 text-red-950" : "bg-zinc-50 text-zinc-900"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold font-body-bn text-[var(--fg-muted)]">
              {isEn ? "Bond / Cheque Trap" : "বন্ড / চেক ফাঁদ"}
            </span>
            <AlertTriangle className={`w-4 h-4 ${hasBondTrap ? "text-red-600" : "text-zinc-400"}`} />
          </div>
          <div className="text-xl sm:text-2xl font-black font-body-bn">
            {hasBondTrap
              ? isEn
                ? "Warning 🚨"
                : "সতর্কতা 🚨"
              : isEn
              ? "Clean Record ✅"
              : "রিপোর্ট নেই ✅"}
          </div>
          <p className="text-[11px] font-semibold mt-1 font-body-bn">
            {hasBondTrap
              ? isEn
                ? `${scorecard.bondTrapRate}% reported forced bonds/cheques`
                : `${scorecard.bondTrapRate}% কর্মীকে বন্ডে স্বাক্ষর করতে হয়েছে`
              : isEn
              ? "No forced bond reports"
              : "জোরপূর্বক বন্ডের তথ্য মেলেনি"}
          </p>
        </div>

        {/* Metric 3: Overtime Norm */}
        <div
          className={`border-2 border-black p-3.5 rounded shadow-[3px_3px_0px_#000] ${
            hasOvertime ? "bg-amber-50 text-amber-950" : "bg-zinc-50 text-zinc-900"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold font-body-bn text-[var(--fg-muted)]">
              {isEn ? "Unpaid Overtime" : "অবৈতনিক ওভারটাইম"}
            </span>
            <Briefcase className={`w-4 h-4 ${hasOvertime ? "text-amber-600" : "text-zinc-400"}`} />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono">
            {scorecard.overtimeRate}%
          </div>
          <p className="text-[11px] font-semibold mt-1 font-body-bn">
            {hasOvertime
              ? isEn
                ? "Mandatory late night/weekend work"
                : "রাত/ছুটিতে বাধ্যতামূলক কাজ"
              : isEn
              ? "Normal workload"
              : "কাজের স্বাভাবিক চাপ"}
          </p>
        </div>

        {/* Metric 4: Release Letter Compliance */}
        <div className="border-2 border-black p-3.5 rounded shadow-[3px_3px_0px_#000] bg-zinc-50 text-zinc-900">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold font-body-bn text-[var(--fg-muted)]">
              {isEn ? "Release Dispute Rate" : "রিলিজ লেটার বিরোধ"}
            </span>
            <FileCheck className="w-4 h-4 text-zinc-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono">
            {scorecard.releaseDisputeRate}%
          </div>
          <p className="text-[11px] font-semibold mt-1 font-body-bn">
            {scorecard.releaseDisputeRate > 0
              ? isEn
                ? "Section 31 certificate disputes"
                : "সেকশন ৩১ সার্টিফিকেট নিয়ে ঝামেলা"
              : isEn
              ? "Standard exit clearance"
              : "স্বাভাবিক ছাড়পত্র প্রক্রিয়া"}
          </p>
        </div>
      </div>

      {/* Exit Drivers Bar Breakdown */}
      {scorecard.topExitReasons.length > 0 && (
        <div className="border-2 border-black p-4 rounded bg-[var(--bg-canvas)] space-y-3">
          <h3 className="font-bold text-sm font-body-bn flex items-center gap-1.5 text-[var(--fg-primary)]">
            <span>
              🚪 {isEn ? "Primary Exit Drivers:" : "চাকরি ছাড়ার প্রধান কারণসমূহ (Exit Drivers):"}
            </span>
          </h3>
          <div className="space-y-2">
            {scorecard.topExitReasons.map((item) => (
              <div key={item.reason} className="space-y-1">
                <div className="flex justify-between text-xs font-bold font-body-bn">
                  <span>{isEn ? formatReasonEn(item.reason) : formatReasonBn(item.reason)}</span>
                  <span className="font-mono">
                    {item.percentage}% ({item.count} {isEn ? "responses" : "জন"})
                  </span>
                </div>
                <div className="w-full bg-zinc-200 h-2.5 rounded-full overflow-hidden border border-black/30">
                  <div
                    className="bg-[var(--brand-primary)] h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
