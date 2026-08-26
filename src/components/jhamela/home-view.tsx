"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";
import { Search, ArrowRight, Users, ShieldCheck, TrendingUp, Flame, ArrowUpRight, Info, MapPin, Sparkles, AlertTriangle, MessageSquare, Loader2, Lock, FileText } from "lucide-react";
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
  const { openService, startReport, openAbout, openMap, openWeekly, openCluster } = useApp();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchHitDTO[] | null>(null);
  const [trending, setTrending] = React.useState<TrendingService[]>([]);
  const [clusters, setClusters] = React.useState<IssueClusterDTO[]>([]);
  const [recentReports, setRecentReports] = React.useState<ReportDTO[]>([]);
  const [trendingLoading, setTrendingLoading] = React.useState(true);
  const [reportsLoading, setReportsLoading] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch trending services, clusters, and recent reports on mount
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setTrendingLoading(true);
      setReportsLoading(true);
      try {
        const [trendRes, clusterRes, repRes] = await Promise.all([
          fetch("/api/services/trending?limit=6", { cache: "no-store" }),
          fetch("/api/clusters", { cache: "no-store" }),
          fetch("/api/reports?limit=10", { cache: "no-store" }),
        ]);

        if (trendRes.ok) {
          const data = await trendRes.json();
          if (!cancelled) setTrending(data.services ?? []);
        }
        if (clusterRes.ok) {
          const cData = await clusterRes.json();
          if (!cancelled) setClusters(cData.clusters ?? []);
        }
        if (repRes.ok) {
          const rData = await repRes.json();
          if (!cancelled) setRecentReports(rData.reports ?? []);
        }
      } catch {
        if (!cancelled) {
          setTrending([]);
          setClusters([]);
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
    debounceRef.current = setTimeout(() => runSearch(val), 300);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    runSearch(query);
  };

  return (
    <div className="flex-1">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden border-b-[3px] border-brutal">
        {/* Diagonal stripe accent banner */}
        <div className="brutal-stripes absolute right-0 top-0 h-2 w-full opacity-90" aria-hidden="true" />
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

              {/* Search bar — discovery is the PRIMARY action (PRD §8) */}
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
                      className="font-body-bn w-full bg-transparent text-base outline-none placeholder:text-[var(--fg-muted)]/70"
                      aria-label={t("cta.search")}
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    className="brutal-btn bg-[var(--brand-primary)] px-6 py-3 font-body-bn text-base font-bold text-[var(--brand-primary-foreground)]"
                  >
                    {t("cta.search.button")}
                  </button>
                </div>
                <div className="font-body-bn mt-2 text-xs text-[var(--fg-muted)]">
                  {t("search.subtitle")}
                </div>
              </form>

              {/* Secondary CTA: report — clearly secondary (outline style, smaller) */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => startReport(null)}
                  className="brutal-btn flex items-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-body-bn text-sm font-bold text-[var(--fg-primary)]"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  {t("cta.report")}
                </button>
                <span className="font-body-bn text-xs text-[var(--fg-muted)]">
                  {t("brand.promise")}
                </span>
              </div>
            </div>

            {/* Right: JHAMELA hero artwork — supporting visual, not overpowering */}
            <div className="hidden lg:block">
              <div className="brutal-card overflow-hidden">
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
                  <SearchResultCard key={hit.service.id} hit={hit} onOpen={() => openService(hit.service.slug)} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Viral Growth & Public Intelligence Hub */}
        {!searched && (
          <div className="mb-10 space-y-6">
            {/* Top 2 Banners: Bangladesh Map & Weekly Intelligence */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* 1. Bangladesh Map Card */}
              <button
                onClick={() => openMap()}
                className="brutal-card p-5 bg-[var(--bg-surface)] text-left border-brutal shadow-hard hover:shadow-hard-accent transition-all group relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-xs font-bold font-body-bn text-[var(--brand-accent)]">
                    <MapPin className="h-3.5 w-3.5" />
                    {locale === "bn" ? "ভৌগোলিক ইনটেলিজেন্স" : "Geographic Map"}
                  </span>
                  <span className="font-latin text-xs font-bold text-[var(--brand-accent)] group-hover:translate-x-1 transition-transform">
                    এক্সপ্লোর করুন →
                  </span>
                </div>
                <h3 className="font-display-bn text-xl sm:text-2xl font-bold text-[var(--fg-primary)] group-hover:text-[var(--brand-accent)] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[var(--brand-accent)] shrink-0" />
                  <span>{locale === "bn" ? "বাংলাদেশ ঝামেলা ম্যাপ" : "Bangladesh Jhamela Map"}</span>
                </h3>
                <p className="font-body-bn text-xs sm:text-sm text-[var(--fg-muted)] mt-1.5 leading-relaxed">
                  সারা দেশের ৬৪ জেলা ও ৮ বিভাগের বাস্তব ভোগান্তি, শীর্ষ সমস্যা এবং জাতীয় ঝামেলা স্কোর এক নজরে দেখুন।
                </p>
              </button>

              {/* 2. Weekly Intelligence Report Card */}
              <button
                onClick={() => openWeekly()}
                className="brutal-card p-5 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] text-left border-brutal shadow-hard hover:shadow-hard-accent transition-all group relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-white/30 bg-white/10 text-xs font-bold font-body-bn text-white">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                    {locale === "bn" ? "সাপ্তাহিক ইনটেলিজেন্স" : "Weekly Intelligence"}
                  </span>
                  <span className="font-latin text-xs font-bold text-white group-hover:translate-x-1 transition-transform">
                    রিপোর্ট দেখুন →
                  </span>
                </div>
                <h3 className="font-display-bn text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-[var(--brand-accent)] shrink-0" />
                  <span>{locale === "bn" ? "এই সপ্তাহের বাংলাদেশ রিপোর্ট" : "Weekly Bangladesh Report"}</span>
                </h3>
                <p className="font-body-bn text-xs sm:text-sm text-white/80 mt-1.5 leading-relaxed">
                  গত ৭ দিনের শীর্ষ ভোগান্তি, দ্রুত বর্ধনশীল সমস্যা এবং সর্বোচ্চ রিপোর্টকৃত এলাকার তালিকা।
                </p>
              </button>
            </div>

            {/* Top Issue Clusters Section */}
            {clusters.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-[var(--state-danger)]" />
                    <h2 className="font-display-bn text-xl sm:text-2xl font-bold text-[var(--fg-primary)]">
                      {locale === "bn" ? "চলতি সমস্যা ক্লাস্টারসমূহ" : "Active Issue Clusters"}
                    </h2>
                  </div>
                  <span className="text-xs font-bold font-body-bn text-[var(--fg-muted)]">
                    {toBnDigits(clusters.length)}টি ক্লাস্টার সক্রিয়
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {clusters.slice(0, 3).map((cl) => (
                    <button
                      key={cl.id}
                      onClick={() => openCluster(cl.slug)}
                      className="brutal-card-sm p-4 text-left bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)] transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span className="text-[11px] font-bold font-body-bn text-[var(--state-danger)] bg-[var(--state-danger)]/10 px-2 py-0.5 rounded">
                            স্কোর {toBnDigits(cl.jhamelaScore)}/১০
                          </span>
                          <span className="font-latin text-[11px] text-[var(--fg-muted)] flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {toBnDigits(cl.affectedCount)} জন ভুক্তভোগী
                          </span>
                        </div>
                        <h4 className="font-display-bn text-base font-bold text-[var(--fg-primary)] group-hover:text-[var(--brand-accent)] line-clamp-2">
                          {cl.titleBn}
                        </h4>
                      </div>
                      <span className="font-body-bn text-xs font-bold text-[var(--brand-accent)] mt-3 flex items-center gap-1">
                        অভিজ্ঞতা দেখুন <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Trending / discovery — ranked by backend from real approved data */}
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
                    onOpen={() => openService(svc.service.slug)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Public Reports Feed — All Published Community Experiences */}
        {!searched && (
          <div className="mt-12 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-[var(--border-strong)]/20 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[var(--brand-accent)]" />
                <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
                  {locale === "bn" ? "সর্বশেষ নাগরিক অভিজ্ঞতাসমূহ" : "Recent Community Experiences"}
                </h2>
              </div>
              <span className="font-body-bn text-xs text-[var(--fg-muted)]">
                সাধারণ মানুষের সরাসরি ও বেনামে জমা দেওয়া বাস্তব তথ্য
              </span>
            </div>

            {reportsLoading ? (
              <div className="flex justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--brand-accent)]" />
              </div>
            ) : recentReports.length === 0 ? (
              <div className="brutal-card p-6 bg-[var(--bg-surface)] text-center space-y-3">
                <p className="font-body-bn text-sm text-[var(--fg-muted)]">
                  এখনো কোনো অনুমোদিত রিপোর্ট নেই। প্রথম নাগরিক হিসেবে আপনার অভিজ্ঞতা জানান!
                </p>
                <button
                  onClick={() => startReport(null)}
                  className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold text-white flex items-center gap-1.5 mx-auto"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>নিজের ঝামেলা জানান</span>
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {recentReports.map((rep) => (
                  <ReportCard key={rep.id} report={rep} />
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
          {/* Top: heading + description + button */}
          <div className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-2xl">
              <h3 className="font-display-bn text-2xl font-bold">{t("about.title")}</h3>
              <p className="font-body-bn mt-2 text-sm text-[var(--fg-muted)]">{t("about.body1")}</p>
            </div>
            <button
              onClick={openAbout}
              className="brutal-btn shrink-0 bg-[var(--brand-primary)] px-5 py-3 font-body-bn text-sm font-bold text-[var(--brand-primary-foreground)]"
            >
              {t("nav.about")}
            </button>
          </div>

          {/* Divider */}
          <div className="border-t border-[var(--border-strong)]/10" />

          {/* Mission quote + founder attribution */}
          <div className="relative p-6 sm:p-8">
            {/* Subtle oversized quote mark */}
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

function SearchResultCard({ hit, onOpen }: { hit: SearchHitDTO; onOpen: () => void }) {
  const { t, locale } = useLocale();
  const name = locale === "bn" ? hit.service.nameBn : hit.service.nameEn;
  const cat = locale === "bn" ? hit.service.categoryNameBn : hit.service.categoryNameEn;
  const bnCount = locale === "bn" ? toBnDigits(hit.reportCount) : String(hit.reportCount);

  return (
    <button
      onClick={onOpen}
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
      {/* Stats */}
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
    </button>
  );
}

// ---------------------------------------------------------------------------
// TrendingCard — renders a single trending service with its earned trend badge.
// Badge is only shown when the backend trendState says so (surging/trending).
// No fake badges. Real counts only.
// ---------------------------------------------------------------------------
function TrendingCard({ svc, onOpen }: { svc: TrendingService; onOpen: () => void }) {
  const { t, locale } = useLocale();
  const name = locale === "bn" ? svc.service.nameBn : svc.service.nameEn;
  const cat = locale === "bn" ? svc.service.categoryNameBn : svc.service.categoryNameEn;
  const bnLifetime = locale === "bn" ? toBnDigits(svc.approvedReportCount) : String(svc.approvedReportCount);

  // Trend badge: only "surging" and "trending" states earn a visible badge.
  // "popular" and "sparse" show no badge (honest — they haven't earned it).
  const showBadge = svc.trendState === "surging" || svc.trendState === "trending";
  const badgeLabel = showBadge ? t(`search.trending.${svc.trendState}`) : "";
  const badgeIcon = svc.trendState === "surging" ? <ArrowUpRight className="h-3 w-3" /> : <Flame className="h-3 w-3" />;
  const badgeClass =
    svc.trendState === "surging"
      ? "border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 text-[var(--brand-accent)]"
      : "border-[var(--state-warning)] bg-[var(--state-warning)]/10 text-[var(--state-warning)]";

  // Recent-activity line: show this-week count only when there IS recent activity
  const hasRecent = svc.recent7Count > 0;
  const recentLabel = hasRecent
    ? t("search.trending.reportsThisWeek", { n: locale === "bn" ? toBnDigits(svc.recent7Count) : svc.recent7Count })
    : null;

  return (
    <button
      onClick={onOpen}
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

      {/* Trend badge — earned, not automatic */}
      {showBadge && (
        <div className="mt-2">
          <span className={`brutal-pill border-2 font-body-bn text-[10px] font-bold ${badgeClass}`}>
            {badgeIcon}
            {badgeLabel}
          </span>
        </div>
      )}

      {/* Real counts — pinned to bottom for grid alignment */}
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
    </button>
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
