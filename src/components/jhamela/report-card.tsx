"use client";

import { useLocale } from "@/components/locale-provider";
import { formatBdt, formatNumber, relativeTime, toBnDigits } from "@/components/jhamela/ui-primitives";
import { SameExperienceButton } from "@/components/jhamela/same-experience-button";
import type { ReportDTO } from "@/lib/types";
import { Paperclip, ShieldCheck } from "lucide-react";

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

  return (
    <article className="brutal-card-sm p-4 transition-transform hover:-translate-y-0.5 bg-[var(--bg-surface)]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-body-bn flex items-center gap-2 text-sm font-bold">
            <span className="inline-block h-2 w-2 shrink-0 rotate-45 bg-[var(--brand-accent)]" aria-hidden="true" />
            {name}
          </div>
          <div className="font-body-bn mt-0.5 text-xs text-[var(--fg-muted)]">{loc}</div>
        </div>
        <div className="font-latin text-xs text-[var(--fg-muted)]">
          {relativeTime(report.submittedAt, locale, t)}
        </div>
      </div>

      {/* Stats grid */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={t("card.cost")} value={formatBdt(report.totalCost, locale)} />
        <Stat label={t("card.time")} value={report.timeTakenDays != null ? `${toBnDigits(report.timeTakenDays)} ${locale === "bn" ? "দিন" : "d"}` : "—"} />
        <Stat label={t("card.visits")} value={formatNumber(report.visitCount, locale)} />
        <Stat label={t("card.dalal")} value={intermediaryLabel[report.intermediaryStatus] ?? report.intermediaryStatus} />
      </div>

      {/* Hassle rating bar */}
      <div className="mt-3">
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
        <p className="font-body-bn mt-3 border-l-2 border-[var(--brand-accent)] bg-[var(--bg-muted-surface)]/50 p-2.5 text-xs sm:text-sm leading-relaxed">
          {report.experienceText}
        </p>
      )}

      {/* Badges */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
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

      {/* Feature 1: "আমার সাথেও হয়েছে" Reaction Loop */}
      <SameExperienceButton
        reportId={report.id}
        clusterId={report.clusterId}
        initialCount={report.sameExperienceCount || 0}
      />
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
