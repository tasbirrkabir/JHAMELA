"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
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
  trendScore: number;
  trendState: TrendState;
}

export function HomeView() {
  const { t, locale } = useLocale();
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

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(val), 200);
  };

  const handleClearSearch = () => {
    setQuery("");
    setResults(null);
    setSearched(false);
  };

  return (
    <div className="flex-1 pb-16">
      {/* ===== HERO: Dynamic Intelligence with Interactive Search ===== */}
      <section className="relative overflow-hidden border-b-4 border-brutal bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]">
        <div className="brutal-stripes h-4 w-full" aria-hidden="true" />
        <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
          {/* Animated Hero & Real Statistics */}
          <ParallaxHero />

          {/* Search box — prominent & brutalist */}
          <div className="mt-8 mx-auto max-w-2xl">
            <div className="relative">
              <label htmlFor="service-search" className="sr-only">
                {t("search.placeholder")}
              </label>
              <input
                id="service-search"
                type="text"
                value={query}
                onChange={handleQueryChange}
                placeholder={t("search.placeholder")}
                className="brutal-input w-full pl-12 pr-10 py-3.5 text-base sm:text-lg font-body-bn bg-[var(--bg-canvas)] text-[var(--fg-primary)] placeholder:text-[var(--fg-muted)] shadow-hard"
                autoComplete="off"
              />
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] pointer-events-none"
                aria-hidden="true"
              />
              {query && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-xs font-bold text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
                  aria-label={t("search.clear")}
                >
                  ✕
                </button>
              )}
            </div>
            <p className="font-body-bn mt-2 text-center text-xs text-white/70">
              {t("search.hint")}
            </p>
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

        {/* Viral Growth & Public Intelligence Hub */}
        {!searched && (
          <div className="mb-10 space-y-6">
            {/* Top 2 Banners: Bangladesh Map & Weekly Intelligence */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* 1. Bangladesh Map Card */}
              <Link
                href="/map"
                className="brutal-card p-5 bg-[var(--bg-surface)] text-left border-brutal shadow-hard hover:shadow-hard-accent transition-all group relative overflow-hidden block"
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
              </Link>

              {/* 2. Weekly Intelligence Report Card */}
              <Link
                href="/weekly-report"
                className="brutal-card p-5 bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] text-left border-brutal shadow-hard hover:shadow-hard-accent transition-all group relative overflow-hidden block"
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
              </Link>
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
                  <Link href="/issues" className="text-xs font-bold font-body-bn text-[var(--brand-accent)] hover:underline">
                    সকল সমস্যা ({toBnDigits(clusters.length)}টি) →
                  </Link>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {clusters.slice(0, 3).map((cl) => (
                    <Link
                      key={cl.id}
                      href={`/issues/${cl.slug}`}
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
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Trending / Discovery */}
        {!searched && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[var(--brand-accent)]" />
                <h2 className="font-display-bn text-2xl font-bold">{t("search.trending")}</h2>
              </div>
              <Link href="/services" className="font-body-bn text-xs font-bold text-[var(--brand-accent)] hover:underline">
                সকল সেবা ডিরেক্টরি →
              </Link>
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
        {!searched && (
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
            ) : recentReports.length === 0 ? (
              <div className="brutal-card p-6 bg-[var(--bg-surface)] text-center space-y-3">
                <p className="font-body-bn text-sm text-[var(--fg-muted)]">
                  এখনো কোনো অনুমোদিত রিপোর্ট নেই। প্রথম নাগরিক হিসেবে আপনার অভিজ্ঞতা জানান!
                </p>
                <Link
                  href="/share"
                  className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-xs font-bold text-white flex items-center gap-1.5 mx-auto inline-flex"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>নিজের ঝামেলা জানান</span>
                </Link>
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

        {/* About CTA */}
        <div className="mt-8 brutal-card-sm overflow-hidden bg-[var(--bg-muted-surface)]">
          <div className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-2xl">
              <h3 className="font-display-bn text-2xl font-bold">{t("about.title")}</h3>
              <p className="font-body-bn mt-2 text-sm text-[var(--fg-muted)]">{t("about.body1")}</p>
            </div>
            <Link
              href="/about"
              className="brutal-btn shrink-0 bg-[var(--brand-primary)] px-5 py-3 font-body-bn text-sm font-bold text-[var(--brand-primary-foreground)]"
            >
              {t("nav.about")}
            </Link>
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
