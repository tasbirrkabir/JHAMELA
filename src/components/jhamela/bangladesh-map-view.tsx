"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { BangladeshGeoCanvas } from "@/components/jhamela/bangladesh-geo-canvas";
import { JhamelaScoreBadge } from "@/components/jhamela/jhamela-score-badge";
import { ReportCard } from "@/components/jhamela/report-card";
import { MapExportModal } from "@/components/jhamela/map-export-modal";
import { trackGrowthEvent } from "@/lib/analytics";
import type { MapSummaryDTO, ReportDTO } from "@/lib/types";
import { MapPin, TrendingUp, AlertTriangle, Loader2, ArrowRight, Search, PlusCircle, Sparkles, Download } from "lucide-react";

export function BangladeshMapView() {
  const { t, locale } = useLocale();
  const { startReport } = useApp();

  const [period, setPeriod] = React.useState<"all" | "30d" | "7d">("all");
  const [data, setData] = React.useState<MapSummaryDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedDivId, setSelectedDivId] = React.useState<string>("div_dhaka");
  const [districtSearch, setDistrictSearch] = React.useState("");
  const [divisionReports, setDivisionReports] = React.useState<ReportDTO[]>([]);
  const [reportsLoading, setReportsLoading] = React.useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = React.useState(false);

  React.useEffect(() => {
    trackGrowthEvent("map_location_viewed", { period });
    let active = true;

    async function fetchMapData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/map/summary?period=${period}`);
        const json = await res.json();
        if (active && res.ok) {
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load map data:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchMapData();
    return () => {
      active = false;
    };
  }, [period]);

  // Fetch real approved reports when division is selected
  React.useEffect(() => {
    let active = true;
    async function fetchDivReports() {
      setReportsLoading(true);
      try {
        const res = await fetch(`/api/reports?divisionId=${selectedDivId}&limit=10`);
        const json = await res.json();
        if (active && res.ok) {
          setDivisionReports(json.reports || []);
        }
      } catch (err) {
        console.error("Failed to load division reports:", err);
      } finally {
        if (active) setReportsLoading(false);
      }
    }

    fetchDivReports();
    return () => {
      active = false;
    };
  }, [selectedDivId]);

  const selectedDivision =
    data?.divisions.find((d) => d.id === selectedDivId) || data?.divisions[0];

  const matchingDistricts = (data?.districts || []).filter(
    (d) =>
      d.divisionId === selectedDivId &&
      (districtSearch === "" ||
        d.nameBn.toLowerCase().includes(districtSearch.toLowerCase()) ||
        d.nameEn.toLowerCase().includes(districtSearch.toLowerCase()))
  );

  const hasReports = (selectedDivision?.reportCount ?? 0) > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-muted-surface)] text-xs font-bold font-body-bn text-[var(--brand-primary)] mb-2">
            <MapPin className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            {locale === "bn" ? "ভৌগোলিক ইনটেলিজেন্স" : "Geographic Intelligence"}
          </div>
          <h1 className="font-display-bn text-3xl md:text-4xl font-bold text-[var(--fg-primary)]">
            {t("map.title")}
          </h1>
          <p className="font-body-bn text-sm text-[var(--fg-muted)] mt-1 max-w-2xl">
            {t("map.subtitle")}
          </p>
        </div>

        {/* Time period filter tabs & Export button */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-[var(--bg-surface)] p-1 border-2 border-[var(--border-strong)] rounded-lg shadow-hard-sm">
            <button
              onClick={() => setPeriod("all")}
              className={`px-3 py-1.5 text-xs font-bold font-body-bn rounded transition-all ${
                period === "all"
                  ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
              }`}
            >
              {t("map.filter.all")}
            </button>
            <button
              onClick={() => setPeriod("30d")}
              className={`px-3 py-1.5 text-xs font-bold font-body-bn rounded transition-all ${
                period === "30d"
                  ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
              }`}
            >
              {t("map.filter.30d")}
            </button>
            <button
              onClick={() => setPeriod("7d")}
              className={`px-3 py-1.5 text-xs font-bold font-body-bn rounded transition-all ${
                period === "7d"
                  ? "bg-[var(--brand-primary)] text-white shadow-hard-sm"
                  : "text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
              }`}
            >
              {t("map.filter.7d")}
            </button>
          </div>

          <button
            onClick={() => setIsExportModalOpen(true)}
            className="brutal-btn px-3 py-2 text-xs font-bold font-body-bn bg-[var(--brand-primary)] text-white flex items-center gap-1.5 shadow-hard-sm hover:bg-[var(--brand-accent)] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>ম্যাপ কার্ড এক্সপোর্ট</span>
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="flex h-96 items-center justify-center brutal-card">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-accent)]" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Real Bangladesh Geographic Division Map (Left 5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <BangladeshGeoCanvas
              divisions={data?.divisions || []}
              selectedDivisionId={selectedDivId}
              onSelectDivision={(id) => {
                setSelectedDivId(id);
                setDistrictSearch("");
              }}
            />

            {/* Quick 8-Division Pill Selector */}
            <div className="brutal-card-sm p-3 bg-[var(--bg-surface)] space-y-2">
              <div className="text-xs font-bold font-body-bn text-[var(--fg-muted)]">
                দ্রুত বিভাগ পরিবর্তন:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(data?.divisions || []).map((div) => {
                  const isSelected = selectedDivId === div.id;
                  return (
                    <button
                      key={div.id}
                      onClick={() => {
                        setSelectedDivId(div.id);
                        setDistrictSearch("");
                      }}
                      className={`px-2.5 py-1 text-xs font-body-bn font-bold rounded border transition-all ${
                        isSelected
                          ? "bg-[var(--brand-primary)] text-white border-black shadow-hard-sm"
                          : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-strong)]/40 hover:border-[var(--brand-accent)]"
                      }`}
                    >
                      {div.nameBn}
                      {div.reportCount > 0 && (
                        <span className="ml-1 font-latin text-[10px] opacity-80">
                          ({toBnDigits(div.reportCount)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected Division Intelligence Card (Right 7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            {selectedDivision ? (
              <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
                <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--border-strong)]/20 pb-4">
                  <div>
                    <span className="text-xs font-bold font-body-bn text-[var(--brand-accent)] uppercase">
                      নির্বাচিত প্রশাসনিক বিভাগ
                    </span>
                    <h2 className="font-display-bn text-2xl sm:text-3xl font-bold text-[var(--fg-primary)] mt-0.5 flex items-center gap-1.5">
                      <MapPin className="h-6 w-6 text-[var(--brand-accent)]" />
                      <span>{selectedDivision.nameBn} বিভাগ</span>
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="font-latin text-2xl sm:text-3xl font-black text-[var(--brand-primary)]">
                      {toBnDigits(selectedDivision.reportCount)}
                    </span>
                    <span className="block font-body-bn text-[10px] text-[var(--fg-muted)]">মোট রিপোর্ট</span>
                  </div>
                </div>

                {/* Score badge & Status */}
                {hasReports ? (
                  <>
                    <JhamelaScoreBadge
                      score={selectedDivision.jhamelaScore}
                      reportCount={selectedDivision.reportCount}
                    />

                    {/* Problems Summary */}
                    <div className="grid sm:grid-cols-2 gap-3 font-body-bn text-xs">
                      <div className="p-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
                        <div className="flex items-center gap-1.5 font-bold text-[var(--brand-accent)] mb-1">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {t("map.mostCommon")}
                        </div>
                        <p className="text-sm font-bold text-[var(--fg-primary)]">
                          {selectedDivision.mostCommonIssueBn || "সেবা জটিলতা"}
                        </p>
                      </div>

                      <div className="p-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
                        <div className="flex items-center gap-1.5 font-bold text-[var(--brand-primary)] mb-1">
                          <TrendingUp className="h-3.5 w-3.5" />
                          {t("map.trending")}
                        </div>
                        <p className="text-sm font-bold text-[var(--fg-primary)]">
                          {selectedDivision.trendingIssueBn || "পাসপোর্ট ও সরকারি সেবা ভোগান্তি"}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Honest Empty State for 0 Reports */
                  <div className="p-5 bg-[var(--bg-canvas)] border-2 border-dashed border-[var(--border-strong)] rounded text-center space-y-2">
                    <p className="font-body-bn text-sm font-bold text-[var(--fg-primary)]">
                      এখনও পর্যাপ্ত রিপোর্ট পাওয়া যায়নি।
                    </p>
                    <p className="font-body-bn text-xs text-[var(--fg-muted)]">
                      {selectedDivision.nameBn} বিভাগে আপনার কোনো অভিজ্ঞতা বা ভোগান্তি থাকলে প্রথম রিপোর্টটি যোগ করুন।
                    </p>
                    <button
                      onClick={() => startReport(null)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--brand-accent)] text-white text-xs font-bold font-body-bn shadow-hard-sm"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      এই এলাকার অভিজ্ঞতা যোগ করুন →
                    </button>
                  </div>
                )}

                {/* Districts Breakdown */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display-bn text-sm font-bold text-[var(--fg-primary)]">
                      {selectedDivision.nameBn} বিভাগের জেলাসমূহ ({toBnDigits(matchingDistricts.length)})
                    </span>
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 absolute left-2 top-2 text-[var(--fg-muted)]" />
                      <input
                        type="text"
                        value={districtSearch}
                        onChange={(e) => setDistrictSearch(e.target.value)}
                        placeholder="জেলা খুঁজুন..."
                        className="text-xs py-1 pl-7 pr-2 border-2 border-[var(--border-strong)] rounded bg-[var(--bg-canvas)] max-w-[140px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                    {matchingDistricts.map((dst) => {
                      const shortDstSlug = dst.slug.startsWith(`${selectedDivision.slug}-`)
                        ? dst.slug.replace(`${selectedDivision.slug}-`, "")
                        : dst.slug;
                      return (
                        <Link
                          key={dst.id}
                          href={`/locations/${selectedDivision.slug}/${shortDstSlug}`}
                          className="flex items-center justify-between p-2 bg-[var(--bg-muted-surface)] hover:bg-[var(--bg-surface)] hover:border-[var(--brand-accent)] border border-[var(--border-strong)] rounded text-xs font-body-bn transition-colors"
                        >
                          <span className="font-bold">{dst.nameBn}</span>
                          <span className="font-latin text-[11px] text-[var(--fg-muted)]">
                            {toBnDigits(dst.reportCount)}টি
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* CTA */}
                <div className="pt-2 border-t-2 border-[var(--border-strong)]/20 flex flex-col sm:flex-row gap-2">
                  <Link
                    href={`/locations/${selectedDivision.slug}`}
                    className="flex-1 brutal-btn bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold font-body-bn text-[var(--fg-primary)] flex items-center justify-center gap-2"
                  >
                    <span>{selectedDivision.nameBn} বিভাগীয় পেজ</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => setIsExportModalOpen(true)}
                    className="flex-1 brutal-btn bg-[var(--bg-muted-surface)] px-4 py-2.5 text-xs font-bold font-body-bn text-[var(--brand-primary)] flex items-center justify-center gap-2 border-2 border-[var(--border-strong)]"
                  >
                    <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
                    <span>কার্ড এক্সপোর্ট</span>
                  </button>
                  <Link
                    href="/share"
                    className="flex-1 brutal-btn bg-[var(--brand-accent)] px-4 py-2.5 text-xs font-bold font-body-bn text-white flex items-center justify-center gap-2 shadow-hard-sm"
                  >
                    <span>রিপোর্ট করুন</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : null}

            {/* Real Reports from this Division */}
            <div className="space-y-3 pt-2">
              <h3 className="font-display-bn text-xl font-bold text-[var(--fg-primary)]">
                {selectedDivision?.nameBn} বিভাগের সাম্প্রতিক অভিজ্ঞতা
              </h3>

              {reportsLoading ? (
                <div className="flex justify-center p-6">
                  <Loader2 className="h-6 w-6 animate-spin text-[var(--brand-accent)]" />
                </div>
              ) : divisionReports.length === 0 ? (
                <div className="brutal-card-sm p-5 bg-[var(--bg-surface)] text-center text-xs font-body-bn text-[var(--fg-muted)]">
                  {selectedDivision?.nameBn} বিভাগে এখনো কোনো বিস্তারিত পাবলিক রিপোর্ট নেই।
                </div>
              ) : (
                <div className="space-y-3">
                  {divisionReports.map((rep) => (
                    <ReportCard key={rep.id} report={rep} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Map Card Export & Share Modal */}
      <MapExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        selectedDivision={selectedDivision}
        allDivisions={data?.divisions || []}
        districts={matchingDistricts}
        period={period}
      />
    </div>
  );
}
