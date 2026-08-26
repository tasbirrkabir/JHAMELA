"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import type { ServiceIntelligenceDTO, ReportDTO, LocationDTO } from "@/lib/types";
import {
  formatBdt, formatNumber, formatPercent, toBnDigits, relativeTime,
  SufficiencyBadge, StatCard, HassleLevel,
} from "@/components/jhamela/ui-primitives";
import { ReportCard } from "@/components/jhamela/report-card";
import { JhamelaScoreBadge } from "@/components/jhamela/jhamela-score-badge";
import { SkeletonText, SkeletonMetric, SkeletonReportCard } from "@/components/jhamela/skeletons";
import { hassleLevel } from "@/lib/aggregation";
import {
  ArrowLeft, MapPin, Share2, Clock, Wallet, RefreshCw, Users, ExternalLink, FileText, TrendingUp,
} from "lucide-react";

interface ServiceData {
  service: ServiceIntelligenceDTO["service"];
  location: { id: string; slug: string; labelBn: string; labelEn: string } | null;
  availableLocations: { id: string; slug: string; labelBn: string; labelEn: string }[];
  aggregate: {
    reportCount: number;
    medianTotalCost: number | null;
    medianExtraCost: number | null;
    medianTimeDays: number | null;
    medianVisitCount: number | null;
    intermediaryRate: number | null;
    selfServiceRate: number | null;
    medianHassleRating: number | null;
    sufficiencyState: "insufficient" | "emerging" | "meaningful";
  };
  comparison: {
    self: { count: number; medianCost: number | null; medianTime: number | null; medianVisits: number | null } | null;
    intermediary: { count: number; medianCost: number | null; medianTime: number | null; medianVisits: number | null } | null;
  };
  reports: ReportDTO[];
  lastUpdated: string | null;
}

export function ServiceView() {
  const { selectedServiceSlug, selectedLocationSlug, setLocation, openService, goHome, startReport } = useApp();
  const { t, locale } = useLocale();
  const [data, setData] = React.useState<ServiceData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [showAllReports, setShowAllReports] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!selectedServiceSlug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const locParam = selectedLocationSlug ? `?location=${encodeURIComponent(selectedLocationSlug)}` : "";
        const res = await fetch(`/api/services/${encodeURIComponent(selectedServiceSlug)}${locParam}`);
        if (!res.ok) {
          if (res.status === 404) throw new Error("not_found");
          throw new Error("fetch_failed");
        }
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedServiceSlug, selectedLocationSlug]);

  if (!selectedServiceSlug) {
    return null;
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl flex-1 px-4 py-6">
        <button onClick={goHome} className="brutal-btn mb-4 bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
          <ArrowLeft className="h-4 w-4" />
          {t("service.back")}
        </button>
        {/* Header skeleton */}
        <div className="brutal-card-sm p-5 sm:p-6 space-y-3">
          <SkeletonText width="40%" />
          <SkeletonText width="60%" className="h-3" />
          <SkeletonText width="30%" className="h-3" />
        </div>
        {/* Metric cards skeleton */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonMetric key={i} />
          ))}
        </div>
        {/* Dalal signal skeleton */}
        <div className="mt-6 brutal-card p-5 sm:p-6 space-y-4 bg-[var(--brand-primary)]">
          <SkeletonText width="30%" className="h-5" />
          <SkeletonText width="50%" className="h-3" />
        </div>
        {/* Report cards skeleton */}
        <div className="mt-6 space-y-3">
          {[1, 2].map((i) => (
            <SkeletonReportCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl flex-1 px-4 py-12">
        <button onClick={goHome} className="brutal-btn bg-[var(--bg-surface)] px-4 py-2 font-body-bn text-sm">
          <ArrowLeft className="h-4 w-4" />
          {t("service.back")}
        </button>
        <div className="brutal-card-sm mt-4 p-6 text-center">
          <p className="font-body-bn text-[var(--fg-muted)]">{t("common.error")}</p>
          <button onClick={() => openService(selectedServiceSlug)} className="brutal-btn mt-3 bg-[var(--brand-primary)] px-4 py-2 font-body-bn text-sm text-[var(--brand-primary-foreground)]">
            {t("common.retry")}
          </button>
        </div>
      </div>
    );
  }

  const name = locale === "bn" ? data.service.nameBn : data.service.nameEn;
  const desc = locale === "bn" ? data.service.descriptionBn : data.service.descriptionEn;
  const catName = locale === "bn" ? data.service.categoryNameBn : data.service.categoryNameEn;
  const agg = data.aggregate;
  const hassle = hassleLevel(agg.medianHassleRating, agg.reportCount);

  const onShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: `ঝামেলা — ${name}`, text: `${name}: ${agg.reportCount} ${t("search.reports")}`, url });
        return;
      } catch {
        /* fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const reportsToShow = showAllReports ? data.reports : data.reports.slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl flex-1 px-4 py-6">
      {/* Back + breadcrumb */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <button onClick={goHome} className="brutal-btn bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
          <ArrowLeft className="h-4 w-4" />
          {t("service.back")}
        </button>
        <button onClick={onShare} className="brutal-btn bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
          <Share2 className="h-4 w-4" />
          {copied ? t("share.copied") : t("service.share")}
        </button>
      </div>

      {/* Header */}
      <header className="brutal-card-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {catName && (
              <div className="font-body-bn mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--brand-accent)]">
                {catName}
              </div>
            )}
            <h1 className="font-display-bn text-3xl font-bold leading-tight sm:text-4xl">{name}</h1>
            {desc && (
              <p className="font-body-bn mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">{desc}</p>
            )}
            {data.service.officialInfoUrl && (
              <a
                href={data.service.officialInfoUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="font-body-bn mt-3 inline-flex items-center gap-1.5 border-2 border-[var(--brand-primary)] bg-[var(--brand-primary)]/5 px-3 py-1.5 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/10"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {t("service.officialLink")}
              </a>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            <SufficiencyBadge state={agg.sufficiencyState} />
            {data.lastUpdated && (
              <div className="font-body-bn flex items-center gap-1 text-xs text-[var(--fg-muted)]">
                <RefreshCw className="h-3 w-3" />
                {t("service.lastUpdated")}: {relativeTime(data.lastUpdated, locale, t)}
              </div>
            )}
          </div>
        </div>

        {/* Location selector */}
        {data.availableLocations.length > 0 && (
          <div className="mt-4 border-t-2 border-[var(--border-strong)]/20 pt-4">
            <div className="font-body-bn mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
              <MapPin className="h-3.5 w-3.5" />
              {t("service.selectLocation")}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLocation(null)}
                className={`brutal-pill border-2 font-body-bn text-xs ${
                  !selectedLocationSlug
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                    : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                }`}
              >
                {t("service.allLocations")}
              </button>
              {data.availableLocations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => setLocation(loc.slug)}
                  className={`brutal-pill border-2 font-body-bn text-xs ${
                    selectedLocationSlug === loc.slug
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                      : "border-[var(--border-strong)] bg-[var(--bg-surface)]"
                  }`}
                >
                  {locale === "bn" ? loc.labelBn : loc.labelEn}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Sufficiency notice */}
      {agg.sufficiencyState !== "meaningful" && (
        <div className="brutal-card-sm mt-4 flex items-start gap-3 border-l-4 border-l-[var(--state-warning)] bg-[var(--state-warning)]/5 p-4">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--state-warning)]" />
          <p className="font-body-bn text-sm text-[var(--fg-primary)]">
            {t(`sufficiency.${agg.sufficiencyState}.desc`)}
          </p>
        </div>
      )}

      {/* ===== Core intelligence: metric cards ===== */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display-bn flex items-center gap-2 text-xl font-bold">
            <TrendingUp className="h-5 w-5" />
            {t("service.communityReported")}
          </h2>
          <span className="font-latin text-sm font-bold">
            {toBnDigits(agg.reportCount)} {t("search.reports")}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t("service.medianCost")}
            value={formatBdt(agg.medianTotalCost, locale)}
            sublabel={agg.medianExtraCost != null && agg.reportCount >= 3 ? `+${formatBdt(agg.medianExtraCost, locale)} ${locale === "bn" ? "অতিরিক্ত" : "extra"}` : undefined}
          />
          <StatCard
            label={t("service.medianTime")}
            value={agg.medianTimeDays != null ? `${toBnDigits(agg.medianTimeDays)}` : "—"}
            sublabel={agg.medianTimeDays != null ? (locale === "bn" ? "দিন" : "days") : undefined}
          />
          <StatCard
            label={t("service.medianVisits")}
            value={formatNumber(agg.medianVisitCount, locale)}
            sublabel={locale === "bn" ? "বার" : "visits"}
          />
          <StatCard
            label={t("service.hassleLevel")}
            value={hassle.sufficient && agg.medianHassleRating != null ? toBnDigits(agg.medianHassleRating) : "—"}
            sublabel={<HassleLevel level={hassle.level} sufficient={hassle.sufficient} />}
          />
        </div>

        {/* Feature 3: Jhamela Score (0..10) */}
        <div className="mt-4">
          <JhamelaScoreBadge
            score={agg.medianHassleRating ? ((agg.medianHassleRating - 1) / 4) * 10 : null}
            reportCount={agg.reportCount}
          />
        </div>
      </section>

      {/* ===== Dalal / intermediary signal — signature feature ===== */}
      <section className="mt-6">
        <div className="brutal-card overflow-hidden bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]">
          <div className="brutal-stripes h-2 w-full opacity-80" aria-hidden="true" />
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display-bn flex items-center gap-2 text-2xl font-bold">
                  <Users className="h-6 w-6 text-[var(--brand-accent)]" />
                  {t("dalal.title")}
                </h2>
                <p className="font-body-bn mt-1 text-sm text-[var(--brand-primary-foreground)]/80">
                  {t("dalal.disclaimer")}
                </p>
              </div>
              {agg.intermediaryRate != null && agg.reportCount >= 3 ? (
                <div className="text-right">
                  <div className="font-latin text-5xl font-extrabold leading-none text-[var(--brand-accent)]">
                    {formatPercent(agg.intermediaryRate, locale)}
                  </div>
                  <div className="font-body-bn mt-1 text-xs text-[var(--brand-primary-foreground)]/80">
                    {t("common.ofReports", { count: toBnDigits(agg.reportCount) })}
                  </div>
                </div>
              ) : (
                <div className="font-body-bn text-sm text-[var(--brand-primary-foreground)]/60">
                  {t("common.notEnoughData")}
                </div>
              )}
            </div>

            {/* Visual bar */}
            {agg.intermediaryRate != null && agg.reportCount >= 3 && (
              <div className="mt-4">
                <div className="flex h-4 border-2 border-[var(--brand-primary-foreground)]/40">
                  <div
                    className="bg-[var(--brand-accent)]"
                    style={{ width: `${agg.intermediaryRate * 100}%` }}
                    aria-hidden="true"
                  />
                  <div className="flex-1 bg-transparent" />
                </div>
                <div className="font-body-bn mt-1.5 flex justify-between text-xs text-[var(--brand-primary-foreground)]/70">
                  <span>{t("dalal.yes")} / {t("dalal.assisted")}</span>
                  <span>{t("dalal.no")} / {t("dalal.preferNot")}</span>
                </div>
              </div>
            )}

            {/* Self-service possibility (among intermediary users) */}
            {agg.selfServiceRate != null && (
              <div className="mt-4 border-t-2 border-[var(--brand-primary-foreground)]/20 pt-3">
                <p className="font-body-bn text-sm text-[var(--brand-primary-foreground)]/90">
                  {t("dalal.selfService")}:{" "}
                  <span className="font-latin font-bold text-[var(--brand-accent)]">
                    {formatPercent(agg.selfServiceRate, locale)}
                  </span>{" "}
                  <span className="text-[var(--brand-primary-foreground)]/70">
                    ({locale === "bn" ? "মধ্যস্থতাকারী ব্যবহারকারীদের মধ্যে" : "among intermediary users"})
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===== Self-service vs intermediary comparison (PRD §18) ===== */}
      {(data.comparison.self || data.comparison.intermediary) && (
        <section className="mt-6">
          <h2 className="font-display-bn mb-3 text-xl font-bold">{t("compare.title")}</h2>
          <div className="brutal-card-sm overflow-hidden">
            <p className="font-body-bn border-b-2 border-[var(--border-strong)] bg-[var(--bg-muted-surface)] p-3 text-xs text-[var(--fg-muted)]">
              {t("compare.subtitle")}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-[var(--border-strong)] bg-[var(--bg-canvas)]">
                    <th className="font-body-bn p-3 text-xs font-semibold uppercase text-[var(--fg-muted)]"></th>
                    <th className="font-body-bn p-3 text-sm font-bold">
                      {t("compare.self")}
                      {data.comparison.self && (
                        <span className="font-latin ml-1 text-xs font-normal text-[var(--fg-muted)]">
                          (n={toBnDigits(data.comparison.self.count)})
                        </span>
                      )}
                    </th>
                    <th className="font-body-bn p-3 text-sm font-bold">
                      {t("compare.intermediary")}
                      {data.comparison.intermediary && (
                        <span className="font-latin ml-1 text-xs font-normal text-[var(--fg-muted)]">
                          (n={toBnDigits(data.comparison.intermediary.count)})
                        </span>
                      )}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <CompareRow label={t("service.medianCost")} self={data.comparison.self?.medianCost} inter={data.comparison.intermediary?.medianCost} format={(v) => formatBdt(v, locale)} />
                  <CompareRow label={t("service.medianTime")} self={data.comparison.self?.medianTime} inter={data.comparison.intermediary?.medianTime} format={(v) => `${toBnDigits(v)} ${locale === "bn" ? "দিন" : "d"}`} />
                  <CompareRow label={t("service.medianVisits")} self={data.comparison.self?.medianVisits} inter={data.comparison.intermediary?.medianVisits} format={(v) => formatNumber(v, locale)} />
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ===== Reports / experiences ===== */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display-bn flex items-center gap-2 text-xl font-bold">
            <Clock className="h-5 w-5" />
            {t("service.reports")}
          </h2>
          {agg.reportCount > 0 && (
            <span className="font-latin text-sm text-[var(--fg-muted)]">
              {toBnDigits(agg.reportCount)} {t("search.reports")}
            </span>
          )}
        </div>

        {data.reports.length === 0 ? (
          /* Empty state — data sufficiency: not enough data (PRD §17, SEO.md §4) */
          <div className="brutal-card-sm p-6 text-center sm:p-8">
            <div className="font-display-bn mx-auto mb-3 flex h-12 w-12 items-center justify-center border-2 border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-2xl text-[var(--brand-accent)]">
              ?
            </div>
            <h3 className="font-body-bn text-lg font-bold">{t("service.noReportsTitle")}</h3>
            <p className="font-body-bn mx-auto mt-2 max-w-md text-sm text-[var(--fg-muted)]">
              {t("service.noReportsBody")}
            </p>
            <button
              onClick={() => startReport(selectedServiceSlug)}
              className="brutal-btn mx-auto mt-4 bg-[var(--brand-accent)] px-5 py-3 font-body-bn text-sm font-bold text-white"
            >
              {t("service.beFirst")}
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3">
              {reportsToShow.map((r) => (
                <ReportCard key={r.id} report={r} />
              ))}
            </div>
            {data.reports.length > 6 && !showAllReports && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowAllReports(true)}
                  className="brutal-btn bg-[var(--bg-surface)] px-5 py-2 font-body-bn text-sm"
                >
                  {t("common.viewAll")} ({toBnDigits(data.reports.length)})
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Secondary CTA — report */}
      <section className="mt-8">
        <div className="brutal-card-sm flex flex-col items-center gap-3 p-6 text-center sm:p-8">
          <Wallet className="h-8 w-8 text-[var(--brand-accent)]" />
          <div>
            <h3 className="font-display-bn text-xl font-bold">{t("cta.report")}</h3>
            <p className="font-body-bn mt-1 text-sm text-[var(--fg-muted)]">{t("brand.promise")}</p>
          </div>
          <button
            onClick={() => startReport(selectedServiceSlug)}
            className="brutal-btn bg-[var(--brand-accent)] px-6 py-3 font-body-bn text-sm font-bold text-white"
          >
            {t("cta.submitAnonymous")}
          </button>
        </div>
      </section>
    </div>
  );
}

function CompareRow({
  label, self, inter, format,
}: {
  label: string;
  self: number | null | undefined;
  inter: number | null | undefined;
  format: (v: number) => string;
}) {
  const { locale } = useLocale();
  const hasSelf = self != null;
  const hasInter = inter != null;
  if (!hasSelf && !hasInter) return null;
  return (
    <tr className="border-b border-[var(--border-strong)]/30">
      <td className="font-body-bn p-3 text-sm font-semibold text-[var(--fg-muted)]">{label}</td>
      <td className="font-latin p-3 text-sm font-bold">{hasSelf ? format(self as number) : (locale === "bn" ? "—" : "—")}</td>
      <td className="font-latin p-3 text-sm font-bold">{hasInter ? format(inter as number) : (locale === "bn" ? "—" : "—")}</td>
    </tr>
  );
}
