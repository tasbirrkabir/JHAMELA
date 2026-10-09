"use client";

import * as React from "react";
import type { ReportDTO } from "@/lib/types";
import { formatBdt, toBnDigits } from "@/components/jhamela/ui-primitives";
import { ShareButton } from "@/components/jhamela/share-modal";
import { BookmarkButton } from "@/components/jhamela/bookmark-button";
import { downloadElementAsPng, copyElementAsImage } from "@/lib/export-image";
import { 
  ShieldCheck, 
  MapPin, 
  Clock, 
  Banknote, 
  Users, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  Image as ImageIcon,
  Square,
  RectangleVertical
} from "lucide-react";
import { toast } from "sonner";

export type CardAspectRatio = "1:1" | "4:5";

interface RealityCardProps {
  report: ReportDTO;
  initialAspectRatio?: CardAspectRatio;
  showActions?: boolean;
}

export function RealityCard({
  report,
  initialAspectRatio = "1:1",
  showActions = true,
}: RealityCardProps) {
  const [aspectRatio, setAspectRatio] = React.useState<CardAspectRatio>(initialAspectRatio);
  const [copied, setCopied] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const [copyingImage, setCopyingImage] = React.useState(false);

  const ratioSuffix = aspectRatio === "1:1" ? "1x1" : "4x5";
  const cardId = `reality-card-${report.id}-${ratioSuffix}`;

  const intermediaryLabel: Record<string, string> = {
    yes: "দালাল প্রয়োজন হয়েছিল",
    no: "দালাল লাগেনি",
    assisted_by_known_person: "পরিচিত কারো সাহায্য নেওয়া হয়েছিল",
    prefer_not_to_say: "তথ্য অপ্রকাশিত",
  };

  const serviceName = report.serviceNameBn || report.serviceText || "নাগরিক সেবা";
  const locationLabel = report.locationLabelBn || "বাংলাদেশ";
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/reports/${report.id}` : `https://jhamela-gules.vercel.app/reports/${report.id}`;

  const handleDownloadPng = async () => {
    setDownloading(true);
    const sizeName = aspectRatio === "1:1" ? "square-1080x1080" : "portrait-1080x1350";
    await downloadElementAsPng(cardId, {
      fileName: `jhamela-report-${report.id.slice(-6)}-${sizeName}.png`,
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

  const handleCopyText = () => {
    const text = `【বাস্তব অভিজ্ঞতা — ${serviceName}】\n📐 সাইজ: ${aspectRatio === "1:1" ? "1080×1080px (Square)" : "1080×1350px (Portrait)"}\n📍 এলাকা: ${locationLabel}\n💰 খরচ: ${report.totalCost ? `৳${toBnDigits(report.totalCost)}` : "অপ্রকাশিত"}\n⏱ সময়: ${report.timeTakenDays ? `${toBnDigits(report.timeTakenDays)} দিন` : "অপ্রকাশিত"}\n👤 দালাল: ${intermediaryLabel[report.intermediaryStatus] || report.intermediaryStatus}\n\n"${report.experienceText || ""}"\n\n🔍 বিস্তারিত ও অন্যান্য রিপোর্ট দেখুন: ${shareUrl}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("কার্ডের বিবরণ কপি করা হয়েছে!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Aspect Ratio / Size Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-hard-sm">
        <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--fg-muted)]">
          <span>কার্ড সাইজ:</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Square (1:1 — 1080 × 1080 px) */}
          <button
            onClick={() => setAspectRatio("1:1")}
            className={`px-3 py-1.5 text-xs font-bold font-body-bn rounded flex items-center gap-1.5 transition-all ${
              aspectRatio === "1:1"
                ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border border-[var(--border-strong)]/40 hover:border-[var(--brand-accent)]"
            }`}
          >
            <Square className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>Square (১:১)</span>
            <span className="hidden sm:inline font-latin text-[10px] opacity-80">1080×1080 px</span>
          </button>

          {/* Portrait (4:5 — 1080 × 1350 px) */}
          <button
            onClick={() => setAspectRatio("4:5")}
            className={`px-3 py-1.5 text-xs font-bold font-body-bn rounded flex items-center gap-1.5 transition-all ${
              aspectRatio === "4:5"
                ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border border-[var(--border-strong)]/40 hover:border-[var(--brand-accent)]"
            }`}
          >
            <RectangleVertical className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>Portrait (৪:৫)</span>
            <span className="hidden sm:inline font-latin text-[10px] opacity-80">1080×1350 px</span>
          </button>
        </div>
      </div>

      {/* Visual Reality Card container for screenshot & sharing */}
      <div className="flex justify-center w-full overflow-hidden">
        <div
          id={cardId}
          className={`relative w-full ${
            aspectRatio === "1:1"
              ? "max-w-[540px] aspect-square flex flex-col justify-between p-5 sm:p-6"
              : "max-w-[500px] aspect-[4/5] flex flex-col justify-between p-6 sm:p-7"
          } overflow-hidden rounded-xl border-[3px] border-[var(--border-strong)] bg-[#FAF8F5] dark:bg-[#151D19] shadow-[6px_6px_0px_0px_rgba(13,56,42,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.9)] text-[var(--fg-primary)]`}
        >
          {/* Top Header Badge & Logo */}
          <div className="flex items-center justify-between border-b-2 border-[var(--border-strong)]/30 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--brand-accent)] text-xs font-black text-white shadow-hard-sm">
                ঝ
              </span>
              <div>
                <span className="font-display-bn text-sm font-black tracking-wide text-[var(--brand-primary)] dark:text-emerald-400">
                  ঝামেলা • JHAMELA
                </span>
                <span className="block font-latin text-[9px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">
                  Ground Reality Card • {aspectRatio === "1:1" ? "1080×1080 (1:1)" : "1080×1350 (4:5)"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[var(--state-success)] bg-[var(--state-success)]/10 px-2.5 py-0.5 text-[10px] font-bold font-body-bn text-[var(--state-success)]">
              <ShieldCheck className="h-3 w-3" />
              <span>যাচাইকৃত বেনামি রিপোর্ট</span>
            </div>
          </div>

          {/* Service & Location Highlight */}
          <div className="mt-2 space-y-0.5">
            <div className="inline-flex items-center gap-1.5 rounded bg-[var(--brand-primary)] px-2.5 py-1 text-xs font-bold font-body-bn text-white">
              <span>{serviceName}</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-body-bn text-[var(--fg-muted)] pt-0.5">
              <MapPin className="h-3.5 w-3.5 text-[var(--state-danger)] shrink-0" />
              <span>{locationLabel}</span>
            </div>
          </div>

          {/* Key Real Quote / Narrative */}
          {report.experienceText ? (
            <div className="relative my-2.5 rounded-lg border-2 border-[var(--border-strong)]/40 bg-[var(--bg-surface)] p-3.5 flex-1 flex flex-col justify-center">
              <span className="absolute -top-2.5 left-4 bg-[var(--brand-accent)] px-2 py-0.5 font-display-bn text-[9px] font-bold text-white rounded">
                নাগরিকের বাস্তব অভিজ্ঞতা
              </span>
              <p className="font-body-bn text-xs sm:text-sm leading-relaxed text-[var(--fg-primary)] pt-1 italic line-clamp-4">
                “{report.experienceText}”
              </p>
            </div>
          ) : (
            <div className="my-2.5 rounded-lg border-2 border-dashed border-[var(--border-strong)]/40 bg-[var(--bg-surface)] p-3 text-center text-xs font-body-bn text-[var(--fg-muted)] flex-1 flex items-center justify-center">
              কোনো লিখিত বিবরণ নেই (শুধুমাত্র সাংখ্যিক উপাত্ত সরবরাহ করা হয়েছে)
            </div>
          )}

          {/* Ground Reality Metrics Box */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 rounded-lg">
            <div className="space-y-0.5">
              <span className="font-body-bn text-[9px] font-bold uppercase text-[var(--fg-muted)] flex items-center gap-1">
                <Banknote className="h-3 w-3 text-[var(--brand-accent)]" />
                প্রকৃত খরচ
              </span>
              <span className="font-latin text-sm font-black text-[var(--fg-primary)] block">
                {report.totalCost != null ? `৳${toBnDigits(report.totalCost)}` : "—"}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="font-body-bn text-[9px] font-bold uppercase text-[var(--fg-muted)] flex items-center gap-1">
                <Clock className="h-3 w-3 text-[var(--brand-accent)]" />
                সময় লেগেছে
              </span>
              <span className="font-latin text-sm font-black text-[var(--fg-primary)] block">
                {report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} দিন` : "—"}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="font-body-bn text-[9px] font-bold uppercase text-[var(--fg-muted)] flex items-center gap-1">
                <Users className="h-3 w-3 text-[var(--brand-accent)]" />
                দালাল সম্পৃক্ততা
              </span>
              <span className="font-body-bn text-[11px] font-bold text-[var(--fg-primary)] block truncate">
                {intermediaryLabel[report.intermediaryStatus] || report.intermediaryStatus}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="font-body-bn text-[9px] font-bold uppercase text-[var(--fg-muted)] flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[var(--brand-accent)]" />
                ভোগান্তির মাত্রা
              </span>
              <span className="font-latin text-sm font-black text-[var(--brand-accent)] block">
                {toBnDigits(report.hassleRating)}/৫
              </span>
            </div>
          </div>

          {/* Card Footer */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-[var(--border-strong)]/20 pt-2 text-[10px] font-body-bn text-[var(--fg-muted)]">
            <span>তথ্যসূত্র: jhamela-gules.vercel.app</span>
            <span className="font-latin">{new Date(report.submittedAt).toLocaleDateString("bn-BD")}</span>
          </div>
        </div>
      </div>

      {/* Share / Copy / Download Actions Bar */}
      {showActions && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <BookmarkButton
              item={{
                id: report.id,
                type: "report",
                title: `${serviceName} — ${locationLabel}`,
                subtitle: report.experienceText ? report.experienceText.slice(0, 70) + "..." : undefined,
                url: `/reports/${report.id}`,
                serviceSlug: report.serviceSlug,
                locationLabel: locationLabel,
              }}
            />

            <button
              onClick={handleDownloadPng}
              disabled={downloading}
              className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--brand-primary)] text-white flex items-center gap-1.5 shadow-hard-sm disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {downloading 
                  ? "প্রস্তুত..." 
                  : `PNG ডাউনলোড (${aspectRatio === "1:1" ? "1080×1080" : "1080×1350"})`}
              </span>
            </button>

            <button
              onClick={handleCopyImage}
              disabled={copyingImage}
              className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--bg-surface)] text-[var(--fg-primary)] flex items-center gap-1.5 disabled:opacity-50"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              <span>{copyingImage ? "কপি..." : "ছবি কপি"}</span>
            </button>

            <button
              onClick={handleCopyText}
              className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--bg-surface)] flex items-center gap-1.5"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--state-success)]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "কপি হয়েছে" : "টেক্সট কপি"}</span>
            </button>
          </div>

          <ShareButton
            title={`${serviceName} — বাস্তব অভিজ্ঞতা`}
            text={`JHAMELA-তে দেখুন ${serviceName} নিয়ে ${locationLabel}-এর বাস্তব অভিজ্ঞতা ও খরচের চিত্র।`}
            url={shareUrl}
          />
        </div>
      )}
    </div>
  );
}
