"use client";

import * as React from "react";
import type { ReportDTO } from "@/lib/types";
import { ReportCard } from "@/components/jhamela/report-card";
import { RealityCard } from "@/components/jhamela/reality-card";
import { GroundRealityReceipt } from "@/components/jhamela/ground-reality-receipt";
import { BookmarkButton } from "@/components/jhamela/bookmark-button";
import { ShareButton } from "@/components/jhamela/share-modal";
import { HelpfulVote } from "@/components/jhamela/helpful-vote";
import { AddUpdateModal } from "@/components/jhamela/add-update-modal";
import {
  ShieldCheck, MapPin, Tag, Briefcase, Lock, ArrowRight, Layout,
  Receipt, Activity, Clock, CheckCircle2, History
} from "lucide-react";
import Link from "next/link";

interface ReportDetailViewProps {
  report: ReportDTO;
  divisionSlug?: string;
  districtSlug?: string;
  upazilaSlug?: string;
  categoryNameBn?: string;
  officialCost?: number | null;
  officialDays?: number | null;
}

export function ReportDetailView({
  report,
  divisionSlug,
  districtSlug,
  upazilaSlug,
  categoryNameBn,
  officialCost,
  officialDays,
}: ReportDetailViewProps) {
  const [activeTab, setActiveTab] = React.useState<"standard" | "reality_card" | "receipt">("standard");
  const [isUpdateModalOpen, setIsUpdateModalOpen] = React.useState(false);

  const serviceName = report.serviceNameBn || report.serviceText || "নাগরিক সেবা";
  const locationLabel = report.locationLabelBn || "বাংলাদেশ";

  // Pre-fill URL for "অনুরূপ অভিজ্ঞতা জানান" (Feature 4)
  const prefillParams = new URLSearchParams();
  if (report.serviceSlug) prefillParams.set("service", report.serviceSlug);
  if (report.reportType) prefillParams.set("type", report.reportType);
  if (report.extortionCategory) prefillParams.set("extortionCategory", report.extortionCategory);
  if (divisionSlug) prefillParams.set("division", divisionSlug);
  if (districtSlug) prefillParams.set("district", districtSlug);
  if (upazilaSlug) prefillParams.set("upazila", upazilaSlug);

  const reportAgainUrl = `/share?${prefillParams.toString()}`;

  return (
    <div className="space-y-6">
      {/* Badges & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap gap-2">
          {report.serviceSlug && (
            <Link
              href={`/services/${report.serviceSlug}`}
              className="brutal-pill border-2 border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] font-body-bn text-xs font-bold hover:bg-[var(--brand-primary)]/20"
            >
              <Briefcase className="h-3 w-3" />
              <span>সেবা: {report.serviceNameBn}</span>
            </Link>
          )}
          {report.categorySlug && (
            <Link
              href={`/categories/${report.categorySlug}`}
              className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-primary)] font-body-bn text-xs font-bold hover:bg-[var(--bg-muted-surface)]"
            >
              <Tag className="h-3 w-3 text-[var(--brand-accent)]" />
              <span>ক্যাটাগরি: {categoryNameBn || "সরকারি সেবা"}</span>
            </Link>
          )}
          {divisionSlug && districtSlug && (
            <Link
              href={upazilaSlug ? `/locations/${divisionSlug}/${districtSlug}/${upazilaSlug}` : `/locations/${divisionSlug}/${districtSlug}`}
              className="brutal-pill border-2 border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)] font-body-bn text-xs font-bold hover:bg-[var(--state-success)]/20"
            >
              <MapPin className="h-3 w-3" />
              <span>{locationLabel}</span>
            </Link>
          )}
        </div>

        {/* Bookmark & Share header actions */}
        <div className="flex items-center gap-2">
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
          <ShareButton
            title={`${serviceName} — নাগরিক অভিজ্ঞতা`}
            text={`JHAMELA-তে দেখুন ${serviceName} নিয়ে ${locationLabel}-এর বাস্তব অভিজ্ঞতা।`}
            url={typeof window !== "undefined" ? window.location.href : `https://jhamela-gules.vercel.app/reports/${report.id}`}
          />
        </div>
      </div>

      {/* View Switcher Tabs (Feature 1) */}
      <div className="flex border-b-2 border-brutal bg-[var(--bg-surface)] p-1 gap-1">
        <button
          onClick={() => setActiveTab("standard")}
          className={`flex-1 py-2 px-3 text-xs font-bold font-body-bn flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "standard"
              ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <Layout className="h-3.5 w-3.5" />
          <span>বিস্তারিত রিপোর্ট</span>
        </button>

        <button
          onClick={() => setActiveTab("reality_card")}
          className={`flex-1 py-2 px-3 text-xs font-bold font-body-bn flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "reality_card"
              ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>বাস্তবতা কার্ড (শেয়ারযোগ্য)</span>
        </button>

        <button
          onClick={() => setActiveTab("receipt")}
          className={`flex-1 py-2 px-3 text-xs font-bold font-body-bn flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "receipt"
              ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
              : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          }`}
        >
          <Receipt className="h-3.5 w-3.5" />
          <span>বাস্তব রসিদ ভাউচার</span>
        </button>
      </div>

      {/* Main View Area */}
      {activeTab === "standard" && (
        <div className="space-y-6">
          <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-strong)]/30 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold font-body-bn text-[var(--state-success)]">
                <ShieldCheck className="h-4 w-4" />
                <span>যাচাইকৃত ও অনুমোদিত বেনামি অভিজ্ঞতা</span>
              </div>
              <span className="font-latin text-xs text-[var(--fg-muted)]">
                {new Date(report.submittedAt).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })}
              </span>
            </div>

            <ReportCard report={report} />
          </div>
        </div>
      )}

      {activeTab === "reality_card" && (
        <div className="space-y-4">
          <RealityCard report={report} />
        </div>
      )}

      {activeTab === "receipt" && (
        <div className="space-y-4">
          <GroundRealityReceipt
            report={report}
            officialCost={officialCost}
            officialDays={officialDays}
          />
        </div>
      )}

      {/* Feature 8: Chronological Report Updates Timeline */}
      <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-strong)]/30 pb-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--brand-accent)]" />
            <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)]">
              ঘটনার পরবর্তী আপডেট ও অগ্রগতি ({report.updates?.length || 0}টি)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setIsUpdateModalOpen(true)}
            className="brutal-btn px-3.5 py-1.5 text-xs font-bold font-body-bn bg-[var(--brand-primary)] text-white flex items-center gap-1.5 shadow-hard-sm"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>আপডেট যোগ করুন</span>
          </button>
        </div>

        <AddUpdateModal
          reportId={report.id}
          isOpen={isUpdateModalOpen}
          onClose={() => setIsUpdateModalOpen(false)}
        />

        {report.updates && report.updates.length > 0 ? (
          <div className="space-y-3 pt-2">
            {report.updates.map((up) => {
              const typeLabels: Record<string, { label: string; color: string }> = {
                resolved: { label: "কাজ সম্পন্ন হয়েছে", color: "bg-[var(--state-success)]/15 text-[var(--state-success)] border-[var(--state-success)]" },
                cost_increase: { label: "খরচ বেড়েছে", color: "bg-[var(--state-danger)]/15 text-[var(--state-danger)] border-[var(--state-danger)]" },
                harassment: { label: "হয়রানি হয়েছে", color: "bg-[var(--brand-accent)]/15 text-[var(--brand-accent)] border-[var(--brand-accent)]" },
                status_change: { label: "অবস্থা পরিবর্তন", color: "bg-[var(--state-warning)]/15 text-[var(--state-warning)] border-[var(--state-warning)]" },
                note: { label: "পরবর্তী নোট", color: "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-strong)]" },
              };
              const tag = typeLabels[up.updateType] || typeLabels.note;

              return (
                <div key={up.id} className="p-4 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded-lg space-y-2">
                  <div className="flex items-center justify-between text-xs font-body-bn">
                    <span className={`px-2 py-0.5 border rounded text-[11px] font-bold ${tag.color}`}>
                      {tag.label}
                    </span>
                    <span className="font-latin text-[11px] text-[var(--fg-muted)]">
                      {new Date(up.createdAt || up.submittedAt || Date.now()).toLocaleDateString("bn-BD", { year: "numeric", month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <p className="font-body-bn text-xs sm:text-sm leading-relaxed text-[var(--fg-primary)]">
                    {up.updateText}
                  </p>

                  {(up.additionalCost != null || up.additionalDays != null) && (
                    <div className="flex gap-4 pt-1 text-xs font-body-bn text-[var(--fg-muted)] border-t border-[var(--border-strong)]/20">
                      {up.additionalCost != null && (
                        <span>অতিরিক্ত খরচ: <strong className="text-[var(--fg-primary)] font-latin">৳{up.additionalCost}</strong></span>
                      )}
                      {up.additionalDays != null && (
                        <span>অতিরিক্ত সময়: <strong className="text-[var(--fg-primary)] font-latin">{up.additionalDays} দিন</strong></span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 bg-[var(--bg-canvas)] border border-dashed border-[var(--border-strong)] rounded text-center space-y-1">
            <p className="font-body-bn text-xs text-[var(--fg-muted)]">
              এই রিপোর্টে এখনও কোনো পরবর্তী আপডেট যোগ করা হয়নি।
            </p>
            <p className="font-body-bn text-[11px] text-[var(--brand-primary)]">
              আপনার ক্ষেত্রে কী ঘটেছে? উপরে "আপডেট যোগ করুন" বাটনে ক্লিক করে জানান।
            </p>
          </div>
        )}
      </div>

      {/* Feature 7: "Was this helpful?" Feedback Vote */}
      <HelpfulVote targetType="report" targetId={report.id} />

      {/* Feature 4: "Report Again / অনুরূপ অভিজ্ঞতা জানান" CTA */}
      <div className="brutal-card p-6 bg-[var(--bg-muted-surface)] border-brutal shadow-hard flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
            আপনার সাথেও কি এমন ঘটেছে?
          </h3>
          <p className="font-body-bn text-xs text-[var(--fg-muted)]">
            অনুরূপ সেবা বা এলাকায় আপনার বাস্তব অভিজ্ঞতা ও খরচের তথ্য যোগ করে ডেটাবেজ শক্তিশালী করুন।
          </p>
        </div>

        <Link
          href={reportAgainUrl}
          className="brutal-btn bg-[var(--brand-accent)] px-5 py-2.5 text-xs font-bold font-body-bn text-white shadow-hard-sm shrink-0 flex items-center gap-1.5"
        >
          <Lock className="h-4 w-4" />
          <span>অনুরূপ অভিজ্ঞতা জানান</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
