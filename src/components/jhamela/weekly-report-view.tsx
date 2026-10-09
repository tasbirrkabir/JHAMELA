"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { trackGrowthEvent } from "@/lib/analytics";
import type { WeeklyReportDTO } from "@/lib/types";
import { Flame, Share2, Copy, Check, Activity, ArrowRight, Loader2, Trophy, Award, MapPin, Megaphone, Lock, FileText, Info, BarChart3 } from "lucide-react";
import { toast } from "sonner";

export function WeeklyReportView() {
  const { t, locale } = useLocale();
  const { openCluster, startReport } = useApp();

  const [data, setData] = React.useState<WeeklyReportDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    trackGrowthEvent("weekly_report_viewed");
    let active = true;

    async function fetchWeekly() {
      setLoading(true);
      try {
        const res = await fetch("/api/weekly");
        const json = await res.json();
        if (active && res.ok && json.report) {
          setData(json.report);
        }
      } catch (err) {
        console.error("Failed to load weekly report:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchWeekly();
    return () => {
      active = false;
    };
  }, []);

  const handleCopyLink = () => {
    trackGrowthEvent("share_clicked", { format: "copy_link", type: "weekly" });
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(t("weekly.copied"));
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShareFacebook = () => {
    trackGrowthEvent("share_clicked", { format: "facebook", type: "weekly" });
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank");
  };

  const handleShareWhatsApp = () => {
    trackGrowthEvent("share_clicked", { format: "whatsapp", type: "weekly" });
    const problemText = data?.mostReportedProblem?.titleBn || "বিভিন্ন নাগরিক সমস্যা";
    const districtText = data?.mostReportedDistrict?.nameBn ? `${data.mostReportedDistrict.nameBn} জেলা` : "সারা বাংলাদেশ";
    const text = encodeURIComponent(`এই সপ্তাহের বাংলাদেশ ঝামেলা রিপোর্ট:\n\n* বিষয়: ${problemText}\n* এলাকা: ${districtText}\n\nবিস্তারিত দেখুন JHAMELA-তে: ${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-accent)]" />
      </div>
    );
  }

  if (!data) return null;

  const dateRange = locale === "bn" ? data.dateRangeBn : data.dateRangeEn;
  const isPreliminary = data.isPreliminary || (data.totalNewReports > 0 && data.totalNewReports < 3);
  const isEmpty = data.totalNewReports === 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard text-center relative overflow-hidden">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn mb-3 shadow-hard-sm">
          <Activity className="h-3.5 w-3.5" />
          <span>
            {t("weekly.badge")} • {isPreliminary ? (locale === "bn" ? `প্রাথমিক তথ্য (${toBnDigits(data.totalNewReports)}টি রিপোর্ট)` : `Preliminary (${data.totalNewReports} report)`) : dateRange}
          </span>
        </div>

        <h1 className="font-display-bn text-3xl md:text-5xl font-black tracking-tight flex items-center justify-center gap-2.5">
          <FileText className="h-8 w-8 md:h-10 md:w-10 text-[var(--brand-accent)]" />
          <span>{t("weekly.title")}</span>
        </h1>
        <p className="font-body-bn text-sm md:text-base text-white/80 max-w-xl mx-auto mt-2">
          {isPreliminary
            ? (locale === "bn"
                ? "গত ৭ দিনে প্রাপ্ত প্রাথমিক গণঅভিজ্ঞতার সারসংক্ষেপ। পর্যাপ্ত তথ্য জমা হলে স্বয়ংক্রিয়ভাবে পূর্ণাঙ্গ ট্রেন্ড ও র‍্যাংকিং তৈরি হবে।"
                : "Preliminary summary of public experiences over the last 7 days. Full ranking activates with larger sample sizes.")
            : t("weekly.subtitle")}
        </p>

        {/* Highlight Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/20 text-left">
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">
              {locale === "bn" ? "এই সপ্তাহে নতুন রিপোর্ট" : "Reports This Week"}
            </span>
            <span className="font-latin text-2xl font-black text-white">
              +{toBnDigits(data.totalNewReports)}
            </span>
          </div>
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">
              {locale === "bn" ? "আমার সাথেও হয়েছে" : "Confirmations"}
            </span>
            <span className="font-latin text-2xl font-black text-white">
              +{toBnDigits(data.totalConfirmations)}
            </span>
          </div>
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">
              {locale === "bn" ? "সক্রিয় জেলা" : "Active Districts"}
            </span>
            <span className="font-latin text-2xl font-black text-white">
              {toBnDigits(data.activeDistrictsCount)}{locale === "bn" ? "টি" : ""}
            </span>
          </div>
        </div>
      </div>

      {isEmpty ? (
        /* Honest Empty State for Weekly Digest */
        <div className="brutal-card p-8 bg-[var(--bg-surface)] border-brutal shadow-hard text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)]">
            <BarChart3 className="h-6 w-6 text-[var(--brand-accent)]" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
              {locale === "bn" ? "এই সপ্তাহে এখনো পর্যাপ্ত রিপোর্ট পাওয়া যায়নি" : "No reports recorded in the last 7 days"}
            </h2>
            <p className="font-body-bn text-xs sm:text-sm text-[var(--fg-muted)]">
              {locale === "bn"
                ? "সাপ্তাহিক র‍্যাংকিং ও ইনটেলিজেন্স শুধুমাত্র নাগরিকদের সরাসরি জমা দেওয়া অনুমোদিত রিপোর্টের ওপর ভিত্তি করে তৈরি হয়। আপনার অভিজ্ঞতা যোগ করে ইনটেলিজেন্স সমৃদ্ধ করুন।"
                : "Weekly intelligence is derived purely from real citizen reports. Add your experience to help build public transparency."}
            </p>
          </div>
          <button
            onClick={() => startReport(null)}
            className="brutal-btn bg-[var(--brand-accent)] px-5 py-2.5 text-xs font-bold font-body-bn text-white inline-flex items-center gap-2 shadow-hard-sm"
          >
            <Lock className="h-4 w-4" />
            <span>{locale === "bn" ? "নিজের অভিজ্ঞতা যোগ করুন" : "Add Your Experience"}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Podium / Preliminary Highlights Grid */}
          <div className="grid md:grid-cols-3 gap-5">
            {/* 1. Problem Card */}
            <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[#FEF08A] text-[#854D0E] flex items-center justify-center font-bold">
                    <Trophy className="h-4 w-4" />
                  </div>
                  <span className="font-body-bn text-xs font-bold uppercase text-[var(--brand-accent)]">
                    {isPreliminary
                      ? (locale === "bn" ? "এই সপ্তাহে পাওয়া অভিজ্ঞতা (প্রাথমিক তথ্য)" : "Reported Experience (Preliminary)")
                      : t("weekly.mostReportedProblem")}
                  </span>
                </div>
                {data.mostReportedProblem ? (
                  <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                    {locale === "bn" ? data.mostReportedProblem.titleBn : data.mostReportedProblem.titleEn}
                  </h2>
                ) : (
                  <p className="font-body-bn text-sm text-[var(--fg-muted)] italic">
                    {locale === "bn" ? "এখনও পর্যাপ্ত তথ্য নেই" : "Not enough data yet"}
                  </p>
                )}
              </div>
              <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn flex justify-between items-center">
                <span>{locale === "bn" ? "মোট অভিযোগ" : "Reports"}</span>
                <span className="font-latin font-black text-sm text-[var(--brand-accent)]">
                  {data.mostReportedProblem ? `${toBnDigits(data.mostReportedProblem.count)}${locale === "bn" ? "টি" : ""}` : "—"}
                </span>
              </div>
            </div>

            {/* 2. Category Card */}
            <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[#E2E8F0] text-[#334155] flex items-center justify-center font-bold">
                    <Award className="h-4 w-4" />
                  </div>
                  <span className="font-body-bn text-xs font-bold uppercase text-[var(--brand-primary)]">
                    {isPreliminary
                      ? (locale === "bn" ? "রিপোর্টকৃত সেবা বিভাগ (প্রাথমিক তথ্য)" : "Reported Category (Preliminary)")
                      : t("weekly.mostReportedCategory")}
                  </span>
                </div>
                {data.mostReportedCategory ? (
                  <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                    {locale === "bn" ? data.mostReportedCategory.nameBn : data.mostReportedCategory.nameEn}
                  </h2>
                ) : (
                  <p className="font-body-bn text-sm text-[var(--fg-muted)] italic">
                    {locale === "bn" ? "এখনও পর্যাপ্ত তথ্য নেই" : "Not enough data yet"}
                  </p>
                )}
              </div>
              <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn flex justify-between items-center">
                <span>{locale === "bn" ? "বিভাগীয় রিপোর্ট" : "Category Reports"}</span>
                <span className="font-latin font-black text-sm text-[var(--brand-primary)]">
                  {data.mostReportedCategory ? `${toBnDigits(data.mostReportedCategory.count)}${locale === "bn" ? "টি" : ""}` : "—"}
                </span>
              </div>
            </div>

            {/* 3. District Card */}
            <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[var(--bg-muted-surface)] text-[var(--brand-accent)] flex items-center justify-center font-bold">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <span className="font-body-bn text-xs font-bold uppercase text-[var(--fg-muted)]">
                    {isPreliminary
                      ? (locale === "bn" ? "রিপোর্টকৃত জেলা (প্রাথমিক তথ্য)" : "Reported District (Preliminary)")
                      : t("weekly.mostReportedDistrict")}
                  </span>
                </div>
                {data.mostReportedDistrict ? (
                  <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                    {locale === "bn" ? `${data.mostReportedDistrict.nameBn} জেলা` : `${data.mostReportedDistrict.nameEn} District`}
                  </h2>
                ) : (
                  <p className="font-body-bn text-sm text-[var(--fg-muted)] italic">
                    {locale === "bn" ? "এখনও পর্যাপ্ত তথ্য নেই" : "Not enough data yet"}
                  </p>
                )}
              </div>
              <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn space-y-1">
                <div className="flex justify-between items-center">
                  <span>{locale === "bn" ? "ঝামেলা স্কোর" : "Jhamela Score"}</span>
                  <span className="font-latin font-black text-sm text-[var(--state-danger)]">
                    {data.mostReportedDistrict?.jhamelaScore != null
                      ? `${toBnDigits(data.mostReportedDistrict.jhamelaScore)} / ১০`
                      : "—"}
                  </span>
                </div>
                {data.mostReportedDistrict?.confidenceNoteBn && (
                  <span className="text-[10px] text-[var(--fg-muted)] font-semibold block border-t border-[var(--border-strong)]/30 pt-1">
                    {locale === "bn" ? data.mostReportedDistrict.confidenceNoteBn : data.mostReportedDistrict.confidenceNoteEn}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Fastest Growing Issue Spotlight / Honest Notice */}
          {data.fastestGrowingIssue ? (
            <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--state-danger)]">
                    <Flame className="h-4 w-4" />
                    <span>{t("weekly.fastestGrowing")}</span>
                  </div>
                  <h3 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
                    {locale === "bn" ? data.fastestGrowingIssue.titleBn : data.fastestGrowingIssue.titleEn}
                  </h3>
                  <p className="font-body-bn text-xs text-[var(--fg-muted)]">
                    {locale === "bn"
                      ? `ক্যাটাগরি: ${data.fastestGrowingIssue.categoryBn} • এই সপ্তাহে বৃদ্ধি +${toBnDigits(data.fastestGrowingIssue.growthThisWeek)}টি রিপোর্ট`
                      : `Category: ${data.fastestGrowingIssue.categoryBn} • Growth this week: +${data.fastestGrowingIssue.growthThisWeek} reports`}
                  </p>
                </div>

                <Link
                  href={`/issues/${data.fastestGrowingIssue.clusterSlug}`}
                  className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white flex items-center gap-1.5 shrink-0"
                >
                  <span>{locale === "bn" ? "বিস্তারিত দেখুন" : "View Details"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="brutal-card p-4 bg-[var(--bg-surface)] border-brutal shadow-hard flex items-center gap-3 text-left">
              <div className="p-2 rounded bg-[var(--bg-muted-surface)] border border-[var(--border-strong)] text-[var(--brand-accent)] shrink-0">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display-bn text-sm font-bold text-[var(--fg-primary)]">
                  {t("weekly.fastestGrowing")}
                </h4>
                <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-0.5">
                  {locale === "bn"
                    ? "এখনও যথেষ্ট তথ্য নেই — আরও অভিজ্ঞতা জমা হলে ট্রেন্ড দেখা যাবে।"
                    : "Not enough data yet — trends will appear as more experiences are shared."}
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Social Share Card Section */}
      <div className="brutal-card p-6 bg-[var(--bg-muted-surface)] border-brutal shadow-hard space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)] flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[var(--brand-accent)]" />
              <span>{t("weekly.sharePrompt")}</span>
            </h3>
            <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-0.5">
              {locale === "bn"
                ? "জনস্বার্থে সাপ্তাহিক তথ্যগুলো ছড়িয়ে দিন যাতে অন্যরাও সচেতন হতে পারে।"
                : "Share this week's community intelligence to help others stay informed."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            onClick={handleShareFacebook}
            className="brutal-btn px-4 py-2 bg-[#1877F2] text-white text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Facebook</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="brutal-btn px-4 py-2 bg-[#25D366] text-white text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="brutal-btn px-4 py-2 bg-[var(--bg-surface)] text-[var(--fg-primary)] text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--state-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? (locale === "bn" ? "কপি হয়েছে" : "Copied!") : (locale === "bn" ? "লিঙ্ক কপি করুন" : "Copy Link")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
