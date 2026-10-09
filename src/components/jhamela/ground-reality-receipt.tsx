"use client";

import * as React from "react";
import type { ReportDTO } from "@/lib/types";
import { formatBdt, toBnDigits } from "@/components/jhamela/ui-primitives";
import { ShareButton } from "@/components/jhamela/share-modal";
import { downloadElementAsPng, copyElementAsImage } from "@/lib/export-image";
import { Receipt, Check, Copy, Printer, ShieldCheck, Download, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface GroundRealityReceiptProps {
  report: ReportDTO;
  officialCost?: number | null;
  officialDays?: number | null;
}

export function GroundRealityReceipt({ report, officialCost, officialDays }: GroundRealityReceiptProps) {
  const [copied, setCopied] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);
  const [copyingImage, setCopyingImage] = React.useState(false);

  const receiptId = `receipt-${report.id}`;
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
    await downloadElementAsPng(receiptId, {
      fileName: `jhamela-receipt-${report.id.slice(-6)}.png`,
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
    const text = `🧾 JHAMELA GROUND REALITY RECEIPT\n--------------------------------\nসেবা: ${serviceName}\nএলাকা: ${locationLabel}\nতারিখ: ${new Date(report.submittedAt).toLocaleDateString("bn-BD")}\n--------------------------------\nমোট খরচ: ৳${report.totalCost != null ? toBnDigits(report.totalCost) : "N/A"}\nসময়: ${report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} দিন` : "N/A"}\nভিজিট: ${report.visitCount != null ? `${toBnDigits(report.visitCount)} বার` : "N/A"}\nদালাল: ${intermediaryLabel[report.intermediaryStatus] || report.intermediaryStatus}\nহয়রানি মাত্রা: ${toBnDigits(report.hassleRating)}/৫\n--------------------------------\nযাচাইকৃত বেনামি রসিদ: ${shareUrl}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("রসিদ কপি করা হয়েছে!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-4">
      {/* Receipt Card */}
      <div
        id={receiptId}
        className="relative mx-auto max-w-md overflow-hidden rounded-md border-[2px] border-[var(--border-strong)] bg-[#FAF8F5] dark:bg-[#1A231F] p-6 shadow-hard text-[var(--fg-primary)] font-mono text-xs"
      >
        {/* Top jagged / dashed border representation */}
        <div className="border-b-2 border-dashed border-[var(--border-strong)] pb-4 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-[var(--brand-accent)]">
            <Receipt className="h-5 w-5" />
            <span className="font-display-bn text-base font-black tracking-wide">
              ঝামেলা বাস্তব রসিদ
            </span>
          </div>
          <div className="font-latin text-[10px] tracking-widest text-[var(--fg-muted)] uppercase">
            Ground Reality Receipt # {report.id.slice(-8).toUpperCase()}
          </div>
          <div className="text-[11px] text-[var(--fg-muted)]">
            তারিখ: {new Date(report.submittedAt).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })}
          </div>
        </div>

        {/* Target Entity */}
        <div className="py-3 border-b border-dashed border-[var(--border-strong)]/40 space-y-1">
          <div className="flex justify-between">
            <span className="text-[var(--fg-muted)]">সেবা / প্রতিষ্ঠান:</span>
            <span className="font-bold text-right font-body-bn">{serviceName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--fg-muted)]">এলাকা:</span>
            <span className="font-bold text-right font-body-bn">{locationLabel}</span>
          </div>
        </div>

        {/* Itemized Reality Breakdown */}
        <div className="py-3 border-b-2 border-dashed border-[var(--border-strong)] space-y-2">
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
            <span className="font-bold font-body-bn text-[11px]">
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
          <div className="py-3 border-b border-dashed border-[var(--border-strong)]/40 text-[11px] leading-relaxed italic text-[var(--fg-muted)]">
            “{report.experienceText}”
          </div>
        )}

        {/* Barcode Mock & Verification Seal */}
        <div className="pt-4 text-center space-y-2">
          <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--state-success)] font-bold font-body-bn">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>যাচাইকৃত বেনামি নাগরিক ভাউচার</span>
          </div>

          <div className="h-8 w-4/5 mx-auto bg-[repeating-linear-gradient(90deg,#000_0px,#000_2px,transparent_2px,transparent_4px,#000_4px,#000_7px,transparent_7px,transparent_9px)] opacity-60" />
          <div className="text-[9px] tracking-widest text-[var(--fg-muted)] uppercase">
            JHAMELA-VERIFIED-DATA-{report.id.slice(-6)}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <button
          onClick={handleDownloadPng}
          disabled={downloading}
          className="brutal-btn px-3 py-1.5 text-xs font-bold font-body-bn bg-[var(--brand-primary)] text-white flex items-center gap-1.5 shadow-hard-sm disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{downloading ? "প্রস্তুত..." : "PNG ডাউনলোড"}</span>
        </button>

        <button
          onClick={handleCopyImage}
          disabled={copyingImage}
          className="brutal-btn px-3 py-1.5 text-xs font-bold font-body-bn bg-[var(--bg-surface)] text-[var(--fg-primary)] flex items-center gap-1.5 disabled:opacity-50"
        >
          <ImageIcon className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>{copyingImage ? "কপি..." : "ছবি কপি"}</span>
        </button>

        <button
          onClick={handleCopyReceipt}
          className="brutal-btn px-3 py-1.5 text-xs font-bold font-body-bn bg-[var(--bg-surface)] flex items-center gap-1.5"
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
