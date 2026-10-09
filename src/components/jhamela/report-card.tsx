"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { formatBdt, formatNumber, relativeTime, toBnDigits } from "@/components/jhamela/ui-primitives";
import { SameExperienceButton } from "@/components/jhamela/same-experience-button";
import { BookmarkButton } from "@/components/jhamela/bookmark-button";
import { ShareButton } from "@/components/jhamela/share-modal";
import type { ReportDTO } from "@/lib/types";
import { Paperclip, ShieldCheck, ArrowUpRight, PlusCircle, AlertCircle } from "lucide-react";

export function ReportCard({ report }: { report: ReportDTO }) {
  const { locale, t } = useLocale();
  const name = locale === "bn" ? report.serviceNameBn : report.serviceNameEn;
  const loc = locale === "bn" ? report.locationLabelBn : report.locationLabelEn;

  const intermediaryLabel: Record<string, string> = {
    yes: t("dalal.yes"),
    no: t("dalal.no"),
    assisted_by_known_person: t("dalal.assisted"),
    prefer_not_to_say: t("dalal.preferNot"),
  };

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/reports/${report.id}` : `https://jhamela-gules.vercel.app/reports/${report.id}`;

  // Feature 4: Prefill link for reporting similar experience
  const prefillParams = new URLSearchParams();
  if (report.serviceSlug) prefillParams.set("service", report.serviceSlug);
  if (report.reportType) prefillParams.set("type", report.reportType);
  if (report.extortionCategory) prefillParams.set("extortionCategory", report.extortionCategory);
  const reportAgainUrl = `/share?${prefillParams.toString()}`;

  return (
    <article className="brutal-card-sm p-4 transition-transform hover:-translate-y-0.5 bg-[var(--bg-surface)] space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            href={`/reports/${report.id}`}
            className="font-body-bn flex items-center gap-2 text-sm font-bold hover:text-[var(--brand-accent)] transition-colors group"
          >
            <span className="inline-block h-2 w-2 shrink-0 rotate-45 bg-[var(--brand-accent)]" aria-hidden="true" />
            <span className="truncate">{name || (report.reportType === "extortion" ? "চাঁদাবাজি / জোরপূর্বক অর্থ দাবি" : "নাগরিক সেবা")}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </Link>
          <div className="font-body-bn mt-0.5 text-xs text-[var(--fg-muted)]">{loc}</div>
        </div>
        <div className="font-latin text-xs text-[var(--fg-muted)]">
          {relativeTime(report.submittedAt, locale, t)}
        </div>
      </div>

      {/* Extortion Tag if applicable */}
      {report.reportType === "extortion" && (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-[var(--state-danger)] bg-[var(--state-danger)]/10 text-[var(--state-danger)] text-xs font-bold font-body-bn">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>জোরপূর্বক অর্থ আদায় / চাঁদাবাজি রিপোর্ট</span>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={t("card.cost")} value={formatBdt(report.totalCost, locale)} />
        <Stat label={t("card.time")} value={report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} ${locale === "bn" ? "দিন" : "d"}` : "—"} />
        <Stat label={t("card.visits")} value={formatNumber(report.visitCount, locale)} />
        <Stat label={t("card.dalal")} value={intermediaryLabel[report.intermediaryStatus] ?? report.intermediaryStatus} />
      </div>

      {/* Hassle rating bar */}
      <div>
        <div className="font-body-bn mb-1 flex items-center justify-between text-xs">
          <span className="font-semibold text-[var(--fg-muted)]">{t("service.hassleLevel")}</span>
          <span className="font-latin font-bold">
            {toBnDigits(report.hassleRating)}/৫
          </span>
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`h-2 flex-1 border border-[var(--border-strong)] ${
                i <= report.hassleRating
                  ? report.hassleRating <= 2
                    ? "bg-[var(--state-success)]"
                    : report.hassleRating <= 3
                    ? "bg-[var(--state-warning)]"
                    : "bg-[var(--state-danger)]"
                  : "bg-[var(--bg-muted-surface)]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Experience text (already redacted server-side) */}
      {report.experienceText && (
        <p className="font-body-bn border-l-2 border-[var(--brand-accent)] bg-[var(--bg-muted-surface)]/50 p-2.5 text-xs sm:text-sm leading-relaxed">
          {report.experienceText}
        </p>
      )}

      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2">
        {report.evidenceAttached && (
          report.evidenceObjectKey ? (
            <a
              href={`/api/media/${report.evidenceObjectKey}`}
              target="_blank"
              rel="noopener noreferrer"
              className="brutal-pill border-2 border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)] hover:bg-[var(--state-success)]/20 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <Paperclip className="h-3 w-3" />
              <span>{t("card.evidence")} (প্রমাণপত্র দেখুন)</span>
            </a>
          ) : (
            <span className="brutal-pill border-2 border-[var(--state-success)] bg-[var(--state-success)]/10 text-[var(--state-success)]">
              <Paperclip className="h-3 w-3" />
              {t("card.evidence")}
            </span>
          )
        )}
        <span className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]">
          <ShieldCheck className="h-3 w-3" />
          {t("card.communityReport")}
        </span>
      </div>

      {/* Actions row: Reaction loop, Bookmark, Share, Report Similar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-strong)]/20 pt-2.5">
        <SameExperienceButton
          reportId={report.id}
          clusterId={report.clusterId}
          initialCount={report.sameExperienceCount || 0}
        />

        <div className="flex items-center gap-1.5">
          <Link
            href={reportAgainUrl}
            title="অনুরূপ অভিজ্ঞতা জানান"
            className="brutal-btn px-2.5 py-1 text-[11px] font-bold font-body-bn bg-[var(--bg-canvas)] flex items-center gap-1 hover:bg-[var(--brand-accent)] hover:text-white transition-colors"
          >
            <PlusCircle className="h-3 w-3 text-[var(--brand-accent)]" />
            <span className="hidden sm:inline">অনুরূপ অভিজ্ঞতা</span>
          </Link>

          <BookmarkButton
            item={{
              id: report.id,
              type: "report",
              title: `${name} — ${loc}`,
              subtitle: report.experienceText ? report.experienceText.slice(0, 70) + "..." : undefined,
              url: `/reports/${report.id}`,
              serviceSlug: report.serviceSlug,
              locationLabel: loc,
            }}
          />

          <ShareButton
            title={`${name} — বাস্তব অভিজ্ঞতা`}
            text={`JHAMELA-তে দেখুন ${name} নিয়ে ${loc}-এর বাস্তব অভিজ্ঞতা।`}
            url={shareUrl}
          />
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] p-2">
      <div className="font-body-bn text-[10px] font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
        {label}
      </div>
      <div className="font-latin text-sm font-bold">{value}</div>
    </div>
  );
}
