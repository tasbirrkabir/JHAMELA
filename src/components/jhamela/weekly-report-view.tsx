"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { trackGrowthEvent } from "@/lib/analytics";
import type { WeeklyReportDTO } from "@/lib/types";
import { Flame, Share2, Copy, Check, Sparkles, ArrowRight, Loader2, PlusCircle, Trophy, Award, MapPin, Megaphone, Lock, FileText } from "lucide-react";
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
    const text = encodeURIComponent(`এই সপ্তাহের বাংলাদেশ ঝামেলা রিপোর্ট:\n\n* শীর্ষ সমস্যা: ${problemText}\n* শীর্ষ জেলা: ${districtText}\n\nবিস্তারিত দেখুন JHAMELA-তে: ${window.location.href}`);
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="brutal-card p-6 md:p-8 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] border-brutal shadow-hard text-center relative overflow-hidden">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 border-2 border-white/40 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn mb-3 shadow-hard-sm">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t("weekly.badge")} • {data.dateRangeBn}</span>
        </div>

        <h1 className="font-display-bn text-3xl md:text-5xl font-black tracking-tight flex items-center justify-center gap-2.5">
          <FileText className="h-8 w-8 md:h-10 md:w-10 text-[var(--brand-accent)]" />
          <span>{t("weekly.title")}</span>
        </h1>
        <p className="font-body-bn text-sm md:text-base text-white/80 max-w-xl mx-auto mt-2">
          {t("weekly.subtitle")}
        </p>

        {/* Highlight Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/20 text-left">
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">এই সপ্তাহে নতুন রিপোর্ট</span>
            <span className="font-latin text-2xl font-black text-white">
              +{toBnDigits(data.totalNewReports)}
            </span>
          </div>
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">আমার সাথেও হয়েছে</span>
            <span className="font-latin text-2xl font-black text-white">
              +{toBnDigits(data.totalConfirmations)}
            </span>
          </div>
          <div className="p-3 bg-white/10 border border-white/20 rounded">
            <span className="font-body-bn text-xs text-white/70 block">সক্রিয় জেলা</span>
            <span className="font-latin text-2xl font-black text-white">
              {toBnDigits(data.activeDistrictsCount)}টি
            </span>
          </div>
        </div>
      </div>

      {!data.hasEnoughData ? (
        /* Honest Empty State for Weekly Digest */
        <div className="brutal-card p-8 bg-[var(--bg-surface)] border-brutal shadow-hard text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)]">
            <Sparkles className="h-6 w-6 text-[var(--brand-accent)]" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
              এই সপ্তাহের ডেটা সংকলনের কাজ চলছে
            </h2>
            <p className="font-body-bn text-xs sm:text-sm text-[var(--fg-muted)]">
              সাপ্তাহিক র‍্যাংকিং ও ইনটেলিজেন্স শুধুমাত্র নাগরিকদের সরাসরি জমা দেওয়া অনুমোদিত রিপোর্টের ওপর ভিত্তি করে তৈরি হয়। পর্যাপ্ত রিপোর্ট জমা হলে সাপ্তাহিক রিপোর্ট প্রকাশিত হবে।
            </p>
          </div>
          <button
            onClick={() => startReport(null)}
            className="brutal-btn bg-[var(--brand-accent)] px-5 py-2.5 text-xs font-bold font-body-bn text-white inline-flex items-center gap-2 shadow-hard-sm"
          >
            <Lock className="h-4 w-4" />
            <span>নিজের অভিজ্ঞতা যোগ করুন</span>
          </button>
        </div>
      ) : (
        <>
          {/* Podium Rankings Grid */}
          <div className="grid md:grid-cols-3 gap-5">
            {/* 1. Most Reported Problem */}
            {data.mostReportedProblem && (
              <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[#FEF08A] text-[#854D0E] flex items-center justify-center font-bold">
                    <Trophy className="h-4 w-4" />
                  </div>
                  <span className="font-body-bn text-xs font-bold uppercase text-[var(--brand-accent)]">
                    {t("weekly.mostReportedProblem")}
                  </span>
                </div>
                <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                  {data.mostReportedProblem.titleBn}
                </h2>
                <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn flex justify-between items-center">
                  <span>মোট অভিযোগ</span>
                  <span className="font-latin font-black text-sm text-[var(--brand-accent)]">
                    {toBnDigits(data.mostReportedProblem.count)}টি
                  </span>
                </div>
              </div>
            )}

            {/* 2. Top Category */}
            {data.mostReportedCategory && (
              <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[#E2E8F0] text-[#334155] flex items-center justify-center font-bold">
                    <Award className="h-4 w-4" />
                  </div>
                  <span className="font-body-bn text-xs font-bold uppercase text-[var(--brand-primary)]">
                    {t("weekly.mostReportedCategory")}
                  </span>
                </div>
                <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                  {data.mostReportedCategory.nameBn}
                </h2>
                <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn flex justify-between items-center">
                  <span>বিভাগীয় রিপোর্ট</span>
                  <span className="font-latin font-black text-sm text-[var(--brand-primary)]">
                    {toBnDigits(data.mostReportedCategory.count)}টি
                  </span>
                </div>
              </div>
            )}

            {/* 3. Top District */}
            {data.mostReportedDistrict && (
              <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-[var(--bg-muted-surface)] text-[var(--brand-accent)] flex items-center justify-center font-bold">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <span className="font-body-bn text-xs font-bold uppercase text-[var(--fg-muted)]">
                    {t("weekly.mostReportedDistrict")}
                  </span>
                </div>
                <h2 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                  {data.mostReportedDistrict.nameBn} জেলা
                </h2>
                <div className="p-2.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded text-xs font-body-bn flex justify-between items-center">
                  <span>ঝামেলা স্কোর</span>
                  <span className="font-latin font-black text-sm text-[var(--state-danger)]">
                    {data.mostReportedDistrict.jhamelaScore != null
                      ? `${toBnDigits(data.mostReportedDistrict.jhamelaScore)} / ১০`
                      : "—"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Fastest Growing Issue Spotlight */}
          {data.fastestGrowingIssue && (
            <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--state-danger)]">
                    <Flame className="h-4 w-4" />
                    <span>{t("weekly.fastestGrowing")}</span>
                  </div>
                  <h3 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
                    {data.fastestGrowingIssue.titleBn}
                  </h3>
                  <p className="font-body-bn text-xs text-[var(--fg-muted)]">
                    ক্যাটাগরি: {data.fastestGrowingIssue.categoryBn} • এই সপ্তাহে যুক্ত হয়েছেন {toBnDigits(data.fastestGrowingIssue.growthThisWeek)} জন ভুক্তভোগী
                  </p>
                </div>

                <button
                  onClick={() => openCluster(data.fastestGrowingIssue!.clusterSlug)}
                  className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold font-body-bn text-white flex items-center gap-1.5 shrink-0"
                >
                  <span>ক্লাস্টার বিস্তারিত দেখুন</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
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
              জনস্বার্থে সাপ্তাহিক তথ্যগুলো ছড়িয়ে দিন যাতে অন্যরাও সচেতন হতে পারে।
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            onClick={handleShareFacebook}
            className="brutal-btn px-4 py-2 bg-[#1877F2] text-white text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Facebook-এ শেয়ার</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="brutal-btn px-4 py-2 bg-[#25D366] text-white text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>WhatsApp-এ পাঠান</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="brutal-btn px-4 py-2 bg-[var(--bg-surface)] text-[var(--fg-primary)] text-xs font-bold font-body-bn flex items-center gap-1.5"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--state-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "কপি হয়েছে" : "লিঙ্ক কপি করুন"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
