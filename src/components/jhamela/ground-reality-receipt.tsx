"use client";

import * as React from "react";
import type { ReportDTO } from "@/lib/types";
import { formatBdt, toBnDigits } from "@/components/jhamela/ui-primitives";
import { ShareButton } from "@/components/jhamela/share-modal";
import { downloadElementAsPng, copyElementAsImage } from "@/lib/export-image";
import { 
  Receipt, 
  Check, 
  Copy, 
  Printer, 
  ShieldCheck, 
  Download, 
  Image as ImageIcon,
  Square,
  RectangleVertical 
} from "lucide-react";
import { toast } from "sonner";

export type CardAspectRatio = "1:1" | "4:5";

interface GroundRealityReceiptProps {
  report: ReportDTO;
  officialCost?: number | null;
  officialDays?: number | null;
  initialAspectRatio?: CardAspectRatio;
}

export function GroundRealityReceipt({
  report,
  officialCost,
  officialDays,
  initialAspectRatio = "1:1",
}: GroundRealityReceiptProps) {
  const [aspectRatio, setAspectRatio] = React.useState<CardAspectRatio>(initialAspectRatio);
  const [copied, setCopied] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const [copyingImage, setCopyingImage] = React.useState(false);

  const ratioSuffix = aspectRatio === "1:1" ? "1x1" : "4x5";
  const receiptId = `receipt-${report.id}-${ratioSuffix}`;
  const serviceName = report.serviceNameBn || report.serviceText || "নাগরিক সেবা";
  const locationLabel = report.locationLabelBn || "বাংলাদেশ";
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/reports/${report.id}` : `https://jhamela-gules.vercel.app/reports/${report.id}`;

  const intermediaryLabel: Record<string, string> = {
    yes: "দালাল সম্পৃক্ত ছিল (YES)",
    no: "দালাল ছাড়া সম্পন্ন (NO)",
    assisted_by_known_person: "পরিচিত কারও সহায়তা (ASSISTED)",
    prefer_not_to_say: "অপ্রকাশিত (N/A)",
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    const sizeName = aspectRatio === "1:1" ? "square-1080x1080" : "portrait-1080x1350";
    await downloadElementAsPng(receiptId, {
      fileName: `jhamela-receipt-${report.id.slice(-6)}-${sizeName}.png`,
      pixelRatio: 2.5,
      backgroundColor: "#FAF8F5",
    });
    setDownloading(false);
  };

  const handleCopyImage = async () => {
    setCopyingImage(true);
    await copyElementAsImage(receiptId, {
      pixelRatio: 2.5,
      backgroundColor: "#FAF8F5",
    });
    setCopyingImage(false);
  };

  const handleCopyReceipt = () => {
    const text = `🧾 JHAMELA GROUND REALITY RECEIPT\n📐 সাইজ: ${aspectRatio === "1:1" ? "1080×1080px (Square)" : "1080×1350px (Portrait)"}\n--------------------------------\nসেবা: ${serviceName}\nএলাকা: ${locationLabel}\nতারিখ: ${new Date(report.submittedAt).toLocaleDateString("bn-BD")}\n--------------------------------\nমোট খরচ: ৳${report.totalCost != null ? toBnDigits(report.totalCost) : "N/A"}\nসময়: ${report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} দিন` : "N/A"}\nভিজিট: ${report.visitCount != null ? `${toBnDigits(report.visitCount)} বার` : "N/A"}\nদালাল: ${intermediaryLabel[report.intermediaryStatus] || report.intermediaryStatus}\nহয়রানি মাত্রা: ${toBnDigits(report.hassleRating)}/৫\n--------------------------------\nযাচাইকৃত বেনামি রসিদ: ${shareUrl}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("রসিদ কপি করা হয়েছে!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Aspect Ratio / Size Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-hard-sm">
        <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--fg-muted)]">
          <span>রসিদের সাইজ:</span>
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

      {/* Receipt Card */}
      <div className="flex justify-center w-full overflow-hidden">
        <div
          id={receiptId}
          className={`relative w-full ${
            aspectRatio === "1:1"
              ? "max-w-[480px] aspect-square flex flex-col justify-between p-5 sm:p-6"
              : "max-w-[460px] aspect-[4/5] flex flex-col justify-between p-6 sm:p-7"
          } overflow-hidden rounded-md border-[2px] border-[var(--border-strong)] bg-[#FAF8F5] dark:bg-[#1A231F] shadow-hard text-[var(--fg-primary)] font-mono text-xs`}
        >
          {/* Top jagged / dashed border representation */}
          <div className="border-b-2 border-dashed border-[var(--border-strong)] pb-3 text-center space-y-0.5">
            <div className="flex items-center justify-center gap-1 text-[var(--brand-accent)]">
              <Receipt className="h-4 w-4" />
              <span className="font-display-bn text-base font-black tracking-wide">
                ঝামেলা বাস্তব রসিদ
              </span>
            </div>
            <div className="font-latin text-[9px] tracking-widest text-[var(--fg-muted)] uppercase">
              Ground Reality Receipt # {report.id.slice(-8).toUpperCase()} • {aspectRatio === "1:1" ? "1080×1080 (1:1)" : "1080×1350 (4:5)"}
            </div>
            <div className="text-[10px] text-[var(--fg-muted)]">
              তারিখ: {new Date(report.submittedAt).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })}
            </div>
          </div>

          {/* Target Entity */}
          <div className="py-2.5 border-b border-dashed border-[var(--border-strong)]/40 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[var(--fg-muted)]">সেবা / প্রতিষ্ঠান:</span>
              <span className="font-bold text-right font-body-bn text-[var(--fg-primary)]">{serviceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--fg-muted)]">এলাকা:</span>
              <span className="font-bold text-right font-body-bn text-[var(--fg-primary)]">{locationLabel}</span>
            </div>
          </div>

          {/* Itemized Reality Breakdown */}
          <div className="py-2.5 border-b-2 border-dashed border-[var(--border-strong)] space-y-1.5 flex-1 flex flex-col justify-center">
            <div className="flex justify-between items-center">
              <span>প্রকৃত পরিশোধিত খরচ</span>
              <span className="font-bold text-sm text-[var(--brand-accent)]">
                {report.totalCost != null ? `৳${toBnDigits(report.totalCost)}` : "—"}
              </span>
            </div>

            {officialCost != null && (
              <div className="flex justify-between items-center text-[10px] text-[var(--fg-muted)]">
                <span>(অফিসিয়াল সরকারি ফি)</span>
                <span>৳{toBnDigits(officialCost)}</span>
              </div>
            )}

            {officialCost != null && report.totalCost != null && report.totalCost > officialCost && (
              <div className="flex justify-between items-center text-[10px] text-[var(--state-danger)] font-bold">
                <span>অতিরিক্ত / অনানুষ্ঠানিক ব্যয়</span>
                <span>+৳{toBnDigits(report.totalCost - officialCost)}</span>
              </div>
            )}

            <div className="flex justify-between items-center pt-1 border-t border-[var(--border-strong)]/20">
              <span>প্রয়োজনীয় সময়</span>
              <span className="font-bold">
                {report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} দিন` : "—"}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span>মোট দপ্তর ভ্রমণ</span>
              <span className="font-bold">{report.visitCount != null ? `${toBnDigits(report.visitCount)} বার` : "—"}</span>
            </div>

            <div className="flex justify-between items-center">
              <span>দালাল সম্পৃক্ততা</span>
              <span className="font-bold font-body-bn text-[10px]">
                {intermediaryLabel[report.intermediaryStatus] || report.intermediaryStatus}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span>হয়রানি রেটিং</span>
              <span className="font-bold text-[var(--brand-accent)]">{toBnDigits(report.hassleRating)} / ৫</span>
            </div>
          </div>

          {/* Narrative if present */}
          {report.experienceText && (
            <div className="py-2 border-b border-dashed border-[var(--border-strong)]/40 text-[10px] leading-relaxed italic text-[var(--fg-muted)] line-clamp-2">
              “{report.experienceText}”
            </div>
          )}

          {/* Barcode Mock & Verification Seal */}
          <div className="pt-2.5 text-center space-y-1.5">
            <div className="flex items-center justify-center gap-1 text-[9px] text-[var(--state-success)] font-bold font-body-bn">
              <ShieldCheck className="h-3 w-3" />
              <span>যাচাইকৃত বেনামি নাগরিক ভাউচার</span>
            </div>

            <div className="h-6 w-3/4 mx-auto bg-[repeating-linear-gradient(90deg,#000_0px,#000_2px,transparent_2px,transparent_4px,#000_4px,#000_7px,transparent_7px,transparent_9px)] opacity-60" />
            <div className="text-[8px] tracking-widest text-[var(--fg-muted)] uppercase">
              JHAMELA-VERIFIED-DATA-{report.id.slice(-6)}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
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
          onClick={handleCopyReceipt}
          className="brutal-btn px-3.5 py-2 text-xs font-bold font-body-bn bg-[var(--bg-surface)] flex items-center gap-1.5"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[var(--state-success)]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "কপি হয়েছে" : "রসিদ টেক্সট কপি"}</span>
        </button>

        <ShareButton
          title={`${serviceName} — গ্রাউন্ড রিয়েলিটি রসিদ`}
          text={`JHAMELA-তে দেখুন ${serviceName} নিয়ে ${locationLabel}-এর বাস্তব রসিদ ও খরচের হিসাব।`}
          url={shareUrl}
        />
      </div>
    </div>
  );
}
