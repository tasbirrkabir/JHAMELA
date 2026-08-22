"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";
import { Search, ArrowRight, Users, ShieldCheck, TrendingUp } from "lucide-react";
import type { SearchHitDTO } from "@/lib/types";
import { formatBdt, formatPercent, toBnDigits } from "@/components/jhamela/ui-primitives";

export function HomeView() {
  const { t, locale } = useLocale();
  const { openService, startReport, openAbout } = useApp();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchHitDTO[] | null>(null);
  const [popular, setPopular] = React.useState<SearchHitDTO[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch popular services on mount — services with the most approved reports first.
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/categories?withServices=true&withCounts=true");
        if (!res.ok) return;
        const data = await res.json();
        const all: SearchHitDTO[] = (data.categories ?? []).flatMap((c: { services?: Array<SearchHitDTO["service"] & { reportCount?: number; sufficiencyState?: SearchHitDTO["sufficiencyState"] }> }) =>
          (c.services ?? []).map((s) => ({
            service: s,
            reportCount: s.reportCount ?? 0,
            sufficiencyState: s.sufficiencyState ?? "insufficient",
            medianCost: null,
            intermediaryRate: null,
          }))
        );
        // Sort by report count desc, then by name — so services with data surface first
        all.sort((a, b) => b.reportCount - a.reportCount);
        if (!cancelled) {
          setPopular(all.slice(0, 6));
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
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
        if (data.popular) setPopular(data.popular);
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
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:pt-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            {/* Left: message + search */}
            <div>
              {/* Brand mark small */}
              <div className="mb-4 flex items-center gap-3">
                
                <img src="/brand/jhamela-mark.svg" alt="JHAMELA" className="h-14 w-14" />
                <div>
                  <div className="font-display-bn text-4xl leading-none text-[var(--brand-primary)] sm:text-5xl">
                    {BRAND.nameBn}
                  </div>
                  <div className="font-latin text-xs uppercase tracking-[0.2em] text-[var(--fg-muted)]">
                    {BRAND.nameEn} · Bangladesh
                  </div>
                </div>
              </div>

              {/* Primary positioning */}
              <h1 className="font-display-bn text-4xl font-bold leading-[1.1] text-[var(--fg-primary)] sm:text-6xl lg:text-7xl">
                {t("brand.tagline")}
              </h1>
              <p className="font-body-bn mt-4 max-w-xl text-base text-[var(--fg-muted)] sm:text-lg">
                {t("brand.subtagline")}
              </p>

              {/* Search bar — discovery is primary (PRD §8) */}
              <form onSubmit={onSubmit} className="mt-6">
                <div className="font-body-bn mb-2 text-sm font-semibold text-[var(--fg-primary)]">
                  {t("search.title")}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="brutal-card-sm flex flex-1 items-center gap-2 bg-[var(--bg-surface)] p-2">
                    <Search className="h-5 w-5 shrink-0 text-[var(--fg-muted)]" />
                    <input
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

              {/* CTAs: discovery primary, report secondary */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => startReport(null)}
                  className="brutal-btn flex items-center gap-2 bg-[var(--brand-accent)] px-5 py-3 font-body-bn text-base font-bold text-white"
                >
                  <ArrowRight className="h-4 w-4" />
                  {t("cta.report")}
                </button>
                <span className="font-body-bn text-sm text-[var(--fg-muted)]">
                  {t("brand.promise")}
                </span>
              </div>
            </div>

            {/* Right: hero brand mark */}
            <div className="hidden lg:block">
              <div className="brutal-card relative overflow-hidden bg-[var(--brand-primary)] p-6">
                
                <img
                  src="/brand/jhamela-hero.svg"
                  alt="A crowd of red human figures forming the silhouette of Bangladesh — many individual experiences form a larger picture."
                  className="mx-auto h-auto w-full max-w-sm"
                />
                <div className="font-body-bn mt-4 text-center text-xs text-[var(--brand-primary-foreground)]/80">
                  {locale === "bn" ? "অনেকের অভিজ্ঞতা থেকে তৈরি বাংলাদেশের চিত্র।" : "Bangladesh, formed from many experiences."}
                </div>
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
            {results && results.length === 0 && !loading && (
              <div className="brutal-card-sm p-6 text-center">
                <p className="font-body-bn text-[var(--fg-muted)]">{t("search.noResults")}</p>
              </div>
            )}
            {results && results.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((hit) => (
                  <SearchResultCard key={hit.service.id} hit={hit} onOpen={() => openService(hit.service.slug)} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Popular / discovery */}
        {!searched && (
          <div>
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[var(--brand-accent)]" />
              <h2 className="font-display-bn text-2xl font-bold">{t("search.popular")}</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {popular.map((hit) => (
                <SearchResultCard key={hit.service.id} hit={hit} onOpen={() => openService(hit.service.slug)} />
              ))}
            </div>
          </div>
        )}

        {/* Trust strip */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <TrustCard icon={<ShieldCheck className="h-6 w-6" />} title={t("about.principle1")} />
          <TrustCard icon={<Users className="h-6 w-6" />} title={t("about.principle2")} />
          <TrustCard icon={<TrendingUp className="h-6 w-6" />} title={t("about.principle4")} />
        </div>

        {/* About CTA */}
        <div className="mt-8 brutal-card-sm p-6 sm:p-8 bg-[var(--bg-muted-surface)]">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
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
      className="brutal-card-sm group p-4 text-left transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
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
      <div className="mt-3 flex items-center gap-3 text-xs">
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
