"use client";

import * as React from "react";
import { BANGLADESH_DIVISION_PATHS, BANGLADESH_MAP_VIEWBOX, type BangladeshDivisionPath } from "@/data/bangladesh-division-paths";
import type { MapLocationSummaryDTO } from "@/lib/types";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { downloadElementAsPng, copyElementAsImage } from "@/lib/export-image";
import { ShareButton } from "@/components/jhamela/share-modal";
import { 
  MapPin, 
  ShieldCheck, 
  Download, 
  Copy, 
  Check, 
  TrendingUp, 
  AlertTriangle, 
  BarChart3, 
  Layers,
  Sparkles,
  Share2
} from "lucide-react";
import { toast } from "sonner";

interface MapRealityCardProps {
  division?: MapLocationSummaryDTO | null;
  allDivisions?: MapLocationSummaryDTO[];
  districts?: MapLocationSummaryDTO[];
  period?: "all" | "30d" | "7d";
  showActions?: boolean;
}

export function MapRealityCard({
  division,
  allDivisions = [],
  districts = [],
  period = "all",
  showActions = true,
}: MapRealityCardProps) {
  const [copiedText, setCopiedText] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const [copyingImage, setCopyingImage] = React.useState(false);

  const isNational = !division;
  const cardId = `map-reality-card-${division?.id || "national"}-${period}`;

  // Period label
  const periodLabel: Record<string, string> = {
    all: "সর্বকালীন সংকলন",
    "30d": "বিগত ৩০ দিনের উপাত্ত",
    "7d": "বিগত ৭ দিনের উপাত্ত",
  };

  // Division map lookup
  const divisionDataMap = React.useMemo(() => {
    const map = new Map<string, MapLocationSummaryDTO>();
    for (const d of allDivisions) {
      map.set(d.id, d);
    }
    return map;
  }, [allDivisions]);

  // Aggregate national stats if no specific division is selected
  const totalReports = isNational
    ? allDivisions.reduce((acc, d) => acc + (d.reportCount || 0), 0)
    : division?.reportCount || 0;

  const validScores = allDivisions.filter((d) => d.jhamelaScore != null && d.reportCount > 0);
  const nationalAvgScore = validScores.length > 0
    ? Number((validScores.reduce((acc, d) => acc + (d.jhamelaScore || 0), 0) / validScores.length).toFixed(1))
    : null;

  const displayScore = isNational ? nationalAvgScore : division?.jhamelaScore;
  const titleBn = isNational
    ? "বাংলাদেশ সামগ্রিক ভৌগোলিক ইনটেলিজেন্স"
    : `${division?.nameBn} বিভাগীয় ভোগান্তি ইনটেলিজেন্স`;

  const topIssue = isNational
    ? "পাসপোর্ট, বিআরটিএ ও ভূমিসেবা জটিলতা"
    : division?.mostCommonIssueBn || "নাগরিক সেবা জটিলতা";

  const trendingIssue = isNational
    ? "দালাল নির্ভরতা ও অতিরিক্ত অর্থ দাবি"
    : division?.trendingIssueBn || "অনানুষ্ঠানিক ব্যয় ও কালক্ষেপণ";

  // Share URL
  const shareUrl = typeof window !== "undefined"
    ? isNational
      ? `${window.location.origin}/map`
      : `${window.location.origin}/locations/${division?.slug || ""}`
    : `https://jhamela-gules.vercel.app/map`;

  const handleDownloadPng = async () => {
    setDownloading(true);
    const fileName = isNational
      ? `jhamela-bangladesh-map-${period}.png`
      : `jhamela-${division?.slug}-map-${period}.png`;
    await downloadElementAsPng(cardId, {
      fileName,
      pixelRatio: 2.5,
      backgroundColor: "#FAF8F5",
    });
    setDownloading(false);
  };

  const handleCopyImage = async () => {
    setCopyingImage(true);
    await copyElementAsImage(cardId, {
      pixelRatio: 2.5,
      backgroundColor: "#FAF8F5",
    });
    setCopyingImage(false);
  };

  const handleCopyTextSummary = () => {
    const text = isNational
      ? `【বাংলাদেশ সামগ্রিক ভৌগোলিক ইনটেলিজেন্স — ঝামেলা ম্যাপ】\n📅 সময়কাল: ${periodLabel[period]}\n📊 মোট পাবলিক রিপোর্ট: ${toBnDigits(totalReports)}টি\n⚠️ প্রধান জটিলতা: ${topIssue}\n📈 ট্রেন্ডিং ইস্যু: ${trendingIssue}\n\n🔍 সম্পূর্ণ মানচিত্র ও জেলাভিত্তিক রিপোর্ট দেখুন: ${shareUrl}`
      : `【${division?.nameBn} বিভাগ — ভৌগোলিক ইনটেলিজেন্স ম্যাপ】\n📅 সময়কাল: ${periodLabel[period]}\n📊 মোট রিপোর্ট: ${toBnDigits(totalReports)}টি\n⭐ ঝামেলা স্কোর: ${displayScore != null ? `${toBnDigits(displayScore)}/১০` : "সংগ্রহাধীন"}\n⚠️ প্রধান সমস্যা: ${topIssue}\n📈 ট্রেন্ডিং: ${trendingIssue}\n\n🔍 বিস্তারিত জেলাভিত্তিক চিত্র দেখুন: ${shareUrl}`;

    navigator.clipboard.writeText(text);
    setCopiedText(true);
    toast.success("ম্যাপ কার্ডের সারসংক্ষেপ টেক্সট কপি করা হয়েছে!");
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Visual Exportable Map Reality Card */}
      <div
        id={cardId}
        className="relative overflow-hidden rounded-xl border-[3px] border-[var(--border-strong)] bg-[#FAF8F5] dark:bg-[#151D19] p-5 sm:p-7 shadow-[6px_6px_0px_0px_rgba(13,56,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.9)] text-[var(--fg-primary)]"
      >
        {/* Top Branding & Verification Header */}
        <div className="flex items-center justify-between border-b-2 border-[var(--border-strong)]/30 pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--brand-accent)] text-sm font-black text-white shadow-hard-sm">
              ঝ
            </span>
            <div>
              <div className="font-display-bn text-sm font-black tracking-wide text-[var(--brand-primary)] dark:text-emerald-400">
                ঝামেলা • JHAMELA
              </div>
              <span className="block font-latin text-[10px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">
                Geographic Ground Reality Map
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[var(--state-success)] bg-[var(--state-success)]/10 px-2.5 py-0.5 text-[11px] font-bold font-body-bn text-[var(--state-success)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>যাচাইকৃত নাগরিক ইনটেলিজেন্স</span>
          </div>
        </div>

        {/* Card Title & Location Highlight */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded bg-[var(--brand-primary)] px-2.5 py-1 text-xs font-bold font-body-bn text-white shadow-sm">
              <MapPin className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              <span>{titleBn}</span>
            </div>
            <p className="font-body-bn text-xs text-[var(--fg-muted)] mt-1">
              {periodLabel[period]} • {toBnDigits(totalReports)}টি অনুমোদিত নাগরিক অভিজ্ঞতা
            </p>
          </div>

          <div className="flex items-center gap-1 rounded bg-[var(--bg-canvas)] border border-[var(--border-strong)]/40 px-2.5 py-1 text-[11px] font-body-bn font-bold text-[var(--fg-muted)]">
            <Layers className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>{isNational ? "৮টি বিভাগ" : `${division?.nameBn} ও সংশ্লিষ্ট জেলা`}</span>
          </div>
        </div>

        {/* Middle Section: Map Visual + High-Level Metrics */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* High-Resolution Clean Map SVG Render */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-3 rounded-lg border-2 border-[var(--border-strong)]/40 bg-[var(--bg-surface)]">
            <div className="w-full max-w-[240px] aspect-[500/650] relative">
              <svg
                viewBox={`0 0 ${BANGLADESH_MAP_VIEWBOX.width} ${BANGLADESH_MAP_VIEWBOX.height}`}
                className="w-full h-full object-contain filter drop-shadow-sm"
                role="img"
                aria-label="বাংলাদেশ ভৌগোলিক ইনটেলিজেন্স মানচিত্র"
              >
                <g>
                  {BANGLADESH_DIVISION_PATHS.map((divPath: BangladeshDivisionPath) => {
                    const divData = divisionDataMap.get(divPath.id);
                    const isSelected = division?.id === divPath.id;
                    const reportCount = divData?.reportCount || 0;
                    const score = divData?.jhamelaScore;

                    let fillColor = "#EBE6DC";
                    if (isSelected) {
                      fillColor = "#0D382A"; // Brand primary dark green
                    } else if (isNational && reportCount > 0) {
                      if (score != null && score >= 7.0) fillColor = "#fee2e2";
                      else if (score != null && score >= 4.0) fillColor = "#fef3c7";
                      else fillColor = "#dbeafe";
                    }

                    const strokeColor = isSelected ? "#E53935" : "#555555";
                    const strokeWidth = isSelected ? 3.5 : 1.5;

                    return (
                      <g key={divPath.id}>
                        <path
                          d={divPath.path}
                          fill={fillColor}
                          stroke={strokeColor}
                          strokeWidth={strokeWidth}
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                        {/* Centroid Label */}
                        <g transform={`translate(${divPath.labelX}, ${divPath.labelY})`}>
                          <text
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="font-body-bn text-[12px] font-black"
                            style={{
                              fill: isSelected ? "#FFFFFF" : "#111827",
                              paintOrder: "stroke",
                              stroke: isSelected ? "#000000" : "#FFFFFF",
                              strokeWidth: 2.5,
                              strokeLinejoin: "round",
                            }}
                          >
                            {divPath.nameBn}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>
            <span className="font-latin text-[9px] text-[var(--fg-muted)] tracking-wider mt-1 uppercase">
              BGD ADM-1 GEO-INTELLIGENCE
            </span>
          </div>

          {/* Right Metrics & Friction Indicators */}
          <div className="md:col-span-7 space-y-3">
            {/* Key 4 Metric Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3">
                <span className="font-body-bn text-[10px] font-bold uppercase text-[var(--fg-muted)] flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-[var(--brand-accent)]" />
                  ঝামেলা সূচক
                </span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-latin text-xl font-black text-[var(--brand-accent)]">
                    {displayScore != null ? `${toBnDigits(displayScore)}/১০` : "সংগ্রহাধীন"}
                  </span>
                </div>
                <span className="block font-body-bn text-[10px] text-[var(--fg-muted)]">
                  {displayScore != null && displayScore >= 7.0
                    ? "🔴 উচ্চ ভোগান্তি এলাকা"
                    : displayScore != null && displayScore >= 4.0
                    ? "🟡 মাঝারি সেবা জটিলতা"
                    : "🟢 তথ্য যাচাইকরণাধীন"}
                </span>
              </div>

              <div className="rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3">
                <span className="font-body-bn text-[10px] font-bold uppercase text-[var(--fg-muted)] flex items-center gap-1">
                  <BarChart3 className="h-3 w-3 text-[var(--brand-primary)]" />
                  মোট রিপোর্ট
                </span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="font-latin text-xl font-black text-[var(--brand-primary)] dark:text-emerald-400">
                    {toBnDigits(totalReports)}
                  </span>
                  <span className="font-body-bn text-xs font-bold text-[var(--fg-muted)]">টি</span>
                </div>
                <span className="block font-body-bn text-[10px] text-[var(--fg-muted)]">
                  যাচাইকৃত বেনামি রিপোর্ট
                </span>
              </div>
            </div>

            {/* Most Common & Trending Problems */}
            <div className="space-y-2 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-[var(--state-danger)] shrink-0 mt-0.5" />
                <div className="text-xs font-body-bn">
                  <span className="font-bold text-[var(--fg-muted)] block text-[10px] uppercase">
                    সর্বাধিক সাধারণ সমস্যা:
                  </span>
                  <span className="font-bold text-[var(--fg-primary)]">{topIssue}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 pt-2 border-t border-[var(--border-strong)]/20">
                <TrendingUp className="h-4 w-4 text-[var(--brand-accent)] shrink-0 mt-0.5" />
                <div className="text-xs font-body-bn">
                  <span className="font-bold text-[var(--fg-muted)] block text-[10px] uppercase">
                    শীর্ষ ট্রেন্ডিং জটিলতা:
                  </span>
                  <span className="font-bold text-[var(--fg-primary)]">{trendingIssue}</span>
                </div>
              </div>
            </div>

            {/* Related Districts Preview if Division is selected */}
            {!isNational && districts.length > 0 && (
              <div className="rounded-lg border-2 border-[var(--border-strong)]/40 bg-[var(--bg-canvas)] p-2.5">
                <span className="font-body-bn text-[10px] font-bold text-[var(--fg-muted)] uppercase block mb-1.5">
                  সংশ্লিষ্ট জেলাসমূহ ({toBnDigits(districts.length)}):
                </span>
                <div className="flex flex-wrap gap-1">
                  {districts.slice(0, 8).map((dst) => (
                    <span
                      key={dst.id}
                      className="inline-flex items-center gap-1 rounded bg-[var(--bg-surface)] border border-[var(--border-strong)]/40 px-2 py-0.5 text-[10px] font-body-bn"
                    >
                      <span className="font-bold">{dst.nameBn}</span>
                      {dst.reportCount > 0 && (
                        <span className="font-latin text-[9px] text-[var(--brand-accent)] font-bold">
                          ({toBnDigits(dst.reportCount)})
                        </span>
                      )}
                    </span>
                  ))}
                  {districts.length > 8 && (
                    <span className="text-[10px] font-body-bn text-[var(--fg-muted)] self-center px-1">
                      +আরো {toBnDigits(districts.length - 8)}টি
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-strong)]/20 pt-3 text-[11px] font-body-bn text-[var(--fg-muted)]">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-accent)]" />
            <span>উৎস: jhamela-gules.vercel.app/map</span>
          </div>
          <div className="flex items-center gap-2">
            <span>বাংলাদেশি নাগরিকদের প্রত্যক্ষ অভিজ্ঞতা</span>
            <span className="font-latin font-bold">
              • {new Date().toLocaleDateString("bn-BD")}
            </span>
          </div>
        </div>
      </div>

      {/* Export / Share Actions Toolbar */}
      {showActions && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Download PNG Button */}
            <button
              onClick={handleDownloadPng}
              disabled={downloading}
              className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--brand-primary)] text-white flex items-center gap-1.5 shadow-hard-sm disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloading ? "প্রস্তুত হচ্ছে..." : "PNG ডাউনলোড"}</span>
            </button>

            {/* Copy Image to Clipboard Button */}
            <button
              onClick={handleCopyImage}
              disabled={copyingImage}
              className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--bg-surface)] text-[var(--fg-primary)] flex items-center gap-1.5 disabled:opacity-50"
            >
              <Copy className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              <span>{copyingImage ? "কপি হচ্ছে..." : "ছবি কপি করুন"}</span>
            </button>

            {/* Copy Text Summary Button */}
            <button
              onClick={handleCopyTextSummary}
              className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--bg-surface)] text-[var(--fg-primary)] flex items-center gap-1.5"
            >
              {copiedText ? <Check className="h-3.5 w-3.5 text-[var(--state-success)]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedText ? "টেক্সট কপি হয়েছে" : "টেক্সট কপি"}</span>
            </button>
          </div>

          {/* Native Web Share Button */}
          <ShareButton
            title={`${titleBn} — JHAMELA`}
            text={`JHAMELA-তে দেখুন ${titleBn}-এর সর্বশেষ ভৌগোলিক ভোগান্তি ও পাবলিক ইনটেলিজেন্স।`}
            url={shareUrl}
          />
        </div>
      )}
    </div>
  );
}
