"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { BRAND } from "@/lib/i18n";
import { Search, ArrowRight, Users, ShieldCheck, TrendingUp, Flame, ArrowUpRight, Info, MessageSquare, Loader2, Lock } from "lucide-react";
import type { SearchHitDTO, IssueClusterDTO, ReportDTO } from "@/lib/types";
import { formatBdt, formatPercent, toBnDigits } from "@/components/jhamela/ui-primitives";
import { SkeletonCard } from "@/components/jhamela/skeletons";
import { ParallaxHero } from "@/components/jhamela/parallax-hero";
import { ReportCard } from "@/components/jhamela/report-card";

type TrendState = "surging" | "trending" | "popular" | "sparse";

interface TrendingService {
  service: SearchHitDTO["service"] & { reportCount?: number };
  approvedReportCount: number;
  recent7Count: number;
  recent30Count: number;
  trendScore: number; // internal, never shown to users
  trendState: TrendState;
}

export function HomeView() {
  const { t, locale } = useLocale();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchHitDTO[] | null>(null);
  const [trending, setTrending] = React.useState<TrendingService[]>([]);
  const [recentReports, setRecentReports] = React.useState<ReportDTO[]>([]);
  const [trendingLoading, setTrendingLoading] = React.useState(true);
  const [reportsLoading, setReportsLoading] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch trending services and recent reports on mount
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setTrendingLoading(true);
      setReportsLoading(true);
      try {
        const [trendRes, repRes] = await Promise.all([
          fetch("/api/services/trending?limit=6", { cache: "no-store" }),
          fetch("/api/reports?limit=10", { cache: "no-store" }),
        ]);

        if (trendRes.ok) {
          const data = await trendRes.json();
          if (!cancelled) setTrending(data.services ?? []);
        }
        if (repRes.ok) {
          const rData = await repRes.json();
          if (!cancelled) setRecentReports(rData.reports ?? []);
        }
      } catch {
        if (!cancelled) {
          setTrending([]);
          setRecentReports([]);
        }
      } finally {
        if (!cancelled) {
          setTrendingLoading(false);
          setReportsLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Debounced search
  const runSearch = React.useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setResults(null);
        setSearched(false);
        return;
      }
      setLoading(true);
      setSearched(true);
      try {
        const res = await fetch(`/api/services/search?q=${encodeURIComponent(q)}&locale=${locale}&limit=12`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [locale]
  );

  const onQueryChange = (val: string) => {
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(val), 250);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    runSearch(query);
  };

  return (
    <div className="flex-1">
      {/* ===== HERO — Exact Original 2-Column Clean Layout ===== */}
      <section className="relative overflow-hidden border-b-[3px] border-brutal bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 sm:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
            {/* Left: message + search — this is the primary information hierarchy */}
            <div>
              {/* Brand mark small */}
              <div className="mb-6 flex items-center gap-3">
                <img src="/brand/jhamela-mark.svg" alt="JHAMELA" className="h-12 w-12" />
                <div>
                  <div className="font-display-bn text-3xl leading-none text-[var(--brand-primary)] sm:text-4xl">
                    {BRAND.nameBn}
                  </div>
                  <div className="font-latin text-[10px] uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                    {BRAND.nameEn} · Bangladesh
                  </div>
                </div>
              </div>

              {/* Primary positioning — strongest hierarchy */}
              <h1 className="font-display-bn text-4xl font-bold leading-[1.1] text-[var(--fg-primary)] sm:text-5xl lg:text-6xl">
                {t("brand.tagline")}
              </h1>
              <p className="font-body-bn mt-3 max-w-xl text-base text-[var(--fg-muted)] sm:text-lg">
                {t("brand.subtagline")}
              </p>

              {/* Search bar — discovery is the PRIMARY action */}
              <form onSubmit={onSubmit} className="mt-7">
                <label htmlFor="jh-search-input" className="font-body-bn mb-2 block text-sm font-semibold text-[var(--fg-primary)]">
                  {t("search.title")}
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="brutal-card-sm flex flex-1 items-center gap-2 bg-[var(--bg-surface)] p-2">
                    <Search className="h-5 w-5 shrink-0 text-[var(--fg-muted)]" />
                    <input
                      id="jh-search-input"
                      type="text"
                      value={query}
                      onChange={(e) => onQueryChange(e.target.value)}
                      placeholder={t("cta.search.placeholder")}
                      className="font-body-bn w-full bg-transparent text-base outline-none placeholder:text-[var(--fg-muted)]/70 text-[var(--fg-primary)]"
                      aria-label={t("cta.search")}
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    className="brutal-btn bg-[var(--brand-primary)] px-6 py-3 font-body-bn text-base font-bold text-[var(--brand-primary-foreground)] shadow-hard-sm"
                  >
                    {t("cta.search.button")}
                  </button>
                </div>
                <div className="font-body-bn mt-2 text-xs text-[var(--fg-muted)]">
                  {t("search.subtitle")}
                </div>
              </form>

              {/* Secondary CTA: report */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/share"
                  className="brutal-btn flex items-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-body-bn text-sm font-bold text-[var(--fg-primary)] shadow-hard-sm transition-transform hover:-translate-y-0.5"
                >
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                  <span>{t("cta.report")}</span>
                </Link>
                <span className="font-body-bn text-xs text-[var(--fg-muted)]">
                  {t("brand.promise")}
                </span>
              </div>
            </div>

            {/* Right: JHAMELA hero artwork — nicely contained in crisp brutalist card */}
            <div className="hidden lg:block">
              <div className="brutal-card overflow-hidden shadow-hard border-brutal bg-[var(--bg-surface)]">
                <ParallaxHero />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SEARCH RESULTS / DISCOVERY ===== */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        {/* Results */}
        {searched && (
          <div className="mb-6">
            <div className="font-body-bn mb-3 flex items-center gap-2 text-lg font-bold">
              <Search className="h-5 w-5" />
              {t("search.results")}
              {loading && <span className="text-sm font-normal text-[var(--fg-muted)]">…</span>}
            </div>
            {loading && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}
            {results && results.length === 0 && !loading && (
              <div className="brutal-card-sm p-6 text-center">
                <p className="font-body-bn text-[var(--fg-muted)]">{t("search.noResults")}</p>
              </div>
            )}
            {results && results.length > 0 && !loading && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((hit) => (
                  <SearchResultCard key={hit.service.id} hit={hit} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Trending Section */}
        {!searched && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[var(--brand-accent)]" />
                <h2 className="font-display-bn text-2xl font-bold">{t("search.trending")}</h2>
              </div>
              <div className="group relative">
                <Info className="h-4 w-4 text-[var(--fg-muted)] cursor-help" aria-hidden="true" />
                <span className="sr-only">{t("search.trending.tooltip")}</span>
                <div className="pointer-events-none absolute right-0 top-6 z-20 hidden w-64 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 text-xs shadow-hard group-hover:block">
                  <p className="font-body-bn text-[var(--fg-muted)]">{t("search.trending.tooltip")}</p>
                </div>
              </div>
            </div>

            {trendingLoading ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : trending.length === 0 ? (
              <div className="brutal-card-sm p-6 text-center">
                <p className="font-body-bn text-[var(--fg-muted)]">{t("search.trending.noData")}</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {trending.map((svc) => (
                  <TrendingCard
                    key={svc.service.id}
                    svc={svc}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Public Reports Feed */}
        {!searched && recentReports.length > 0 && (
          <div className="mt-12 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[var(--border-strong)]/20 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[var(--brand-accent)]" />
                <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
                  {locale === "bn" ? "সর্বশেষ নাগরিক অভিজ্ঞতাসমূহ" : "Recent Community Experiences"}
                </h2>
              </div>
              <Link href="/reports" className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline">
                সকল রিপোর্ট দেখুন ({recentReports.length}টি) →
              </Link>
            </div>

            {reportsLoading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--brand-accent)]" />
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {recentReports.map((rep) => (
                  <div key={rep.id} className="space-y-1">
                    <ReportCard report={rep} />
                    <div className="flex justify-end pr-1">
                      <Link href={`/reports/${rep.id}`} className="font-body-bn text-[11px] font-bold text-[var(--brand-accent)] hover:underline">
                        একক রিপোর্ট পেজ →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Trust strip */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <TrustCard icon={<ShieldCheck className="h-6 w-6" />} title={t("about.principle1")} />
          <TrustCard icon={<Users className="h-6 w-6" />} title={t("about.principle2")} />
          <TrustCard icon={<TrendingUp className="h-6 w-6" />} title={t("about.principle4")} />
        </div>

        {/* About CTA + Founder Mission */}
        <div className="mt-8 brutal-card-sm overflow-hidden bg-[var(--bg-muted-surface)]">
          <div className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-2xl">
              <h3 className="font-display-bn text-2xl font-bold">{t("about.title")}</h3>
              <p className="font-body-bn mt-2 text-sm text-[var(--fg-muted)]">{t("about.body1")}</p>
            </div>
            <Link
              href="/about"
              className="brutal-btn shrink-0 bg-[var(--brand-primary)] px-5 py-3 font-body-bn text-sm font-bold text-[var(--brand-primary-foreground)] shadow-hard-sm"
            >
              {t("nav.about")}
            </Link>
          </div>

          {/* Divider */}
          <div className="border-t border-[var(--border-strong)]/10" />

          {/* Mission quote + founder attribution */}
          <div className="relative p-6 sm:p-8">
            <span
              className="font-display-bn pointer-events-none absolute left-4 top-3 text-6xl leading-none select-none text-[var(--brand-primary)]/[0.06] sm:left-6"
              aria-hidden="true"
            >
              &ldquo;
            </span>
            <p className="font-display-bn relative z-10 pl-6 text-base leading-relaxed text-[var(--brand-primary)]/70 sm:text-lg">
              Transparency begins when people no longer have to keep their experiences to themselves.
            </p>

            {/* Attribution */}
            <a
              href="https://tasbirkabir.me"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-3 ml-6 inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-all duration-300 ease-out hover:bg-[var(--brand-primary)]/8 focus-visible:bg-[var(--brand-primary)]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
              aria-label="Tasbir Kabir, Founder of JHAMELA"
            >
              <img
                src="/brand/founder-avatar.png"
                alt="Tasbir Kabir"
                className="h-7 w-7 rounded-full border border-[var(--border-strong)]/15 object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105"
              />
              <span className="flex flex-col leading-tight">
                <span className="font-body-bn text-xs font-bold text-[var(--fg-primary)] transition-colors group-hover:text-[var(--brand-primary)] group-hover:underline group-focus-visible:text-[var(--brand-primary)] group-focus-visible:underline">
                  Tasbir Kabir
                </span>
                <span className="font-latin text-[9px] uppercase tracking-wider text-[var(--fg-muted)] transition-colors group-hover:text-[var(--brand-primary)]/60 group-focus-visible:text-[var(--brand-primary)]/60">
                  Founder, JHAMELA
                </span>
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function SearchResultCard({ hit }: { hit: SearchHitDTO }) {
  const { t, locale } = useLocale();
  const name = locale === "bn" ? hit.service.nameBn : hit.service.nameEn;
  const cat = locale === "bn" ? hit.service.categoryNameBn : hit.service.categoryNameEn;
  const bnCount = locale === "bn" ? toBnDigits(hit.reportCount) : String(hit.reportCount);

  return (
    <Link
      href={`/services/${hit.service.slug}`}
      className="brutal-card-sm group flex h-full flex-col p-4 text-left transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-body-bn truncate text-base font-bold">{name}</h3>
          {cat && (
            <span className="font-body-bn text-xs text-[var(--fg-muted)]">{cat}</span>
          )}
        </div>
        <span className="font-latin shrink-0 text-xs font-bold uppercase tracking-wide text-[var(--brand-accent)]">
          →
        </span>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-3 pt-3 text-xs">
        <span className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] font-latin">
          {bnCount} {t("search.reports")}
        </span>
        {hit.medianCost != null && (
          <span className="font-latin text-[var(--fg-muted)]">
            {t("service.medianCost")}: {formatBdt(hit.medianCost, locale)}
          </span>
        )}
        {hit.intermediaryRate != null && hit.reportCount >= 3 && (
          <span className="font-latin text-[var(--fg-muted)]">
            {t("dalal.title")}: {formatPercent(hit.intermediaryRate, locale)}
          </span>
        )}
      </div>
    </Link>
  );
}

function TrendingCard({ svc }: { svc: TrendingService }) {
  const { t, locale } = useLocale();
  const name = locale === "bn" ? svc.service.nameBn : svc.service.nameEn;
  const cat = locale === "bn" ? svc.service.categoryNameBn : svc.service.categoryNameEn;
  const bnLifetime = locale === "bn" ? toBnDigits(svc.approvedReportCount) : String(svc.approvedReportCount);

  const showBadge = svc.trendState === "surging" || svc.trendState === "trending";
  const badgeLabel = showBadge ? t(`search.trending.${svc.trendState}`) : "";
  const badgeIcon = svc.trendState === "surging" ? <ArrowUpRight className="h-3 w-3" /> : <Flame className="h-3 w-3" />;
  const badgeClass =
    svc.trendState === "surging"
      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]"
      : "border-[var(--state-warning)] bg-[var(--state-warning)]/10 text-[var(--state-warning)]";

  const hasRecent = svc.recent7Count > 0;
  const recentLabel = hasRecent
    ? t("search.trending.reportsThisWeek", { n: locale === "bn" ? toBnDigits(svc.recent7Count) : svc.recent7Count })
    : null;

  return (
    <Link
      href={`/services/${svc.service.slug}`}
      className="brutal-card-sm group flex h-full flex-col p-4 text-left transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-body-bn truncate text-base font-bold">{name}</h3>
          {cat && (
            <span className="font-body-bn text-xs text-[var(--fg-muted)]">{cat}</span>
          )}
        </div>
        <span className="font-latin shrink-0 text-xs font-bold uppercase tracking-wide text-[var(--brand-accent)]">
          →
        </span>
      </div>

      {showBadge && (
        <div className="mt-2">
          <span className={`brutal-pill border-2 font-body-bn text-[10px] font-bold ${badgeClass}`}>
            {badgeIcon}
            {badgeLabel}
          </span>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-xs">
        <span className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-canvas)] font-latin">
          {bnLifetime} {t("search.reports")}
        </span>
        {recentLabel && (
          <span className="font-body-bn text-[var(--fg-muted)]">{recentLabel}</span>
        )}
        {svc.trendState === "sparse" && (
          <span className="font-body-bn text-[var(--state-warning)]">{t("search.trending.sparse")}</span>
        )}
      </div>
    </Link>
  );
}

function TrustCard({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="brutal-card-sm flex items-start gap-3 p-4">
      <div className="shrink-0 border-2 border-[var(--brand-primary)] bg-[var(--brand-primary)] p-2 text-[var(--brand-primary-foreground)]">
        {icon}
      </div>
      <p className="font-body-bn text-sm font-semibold">{title}</p>
    </div>
  );
}
