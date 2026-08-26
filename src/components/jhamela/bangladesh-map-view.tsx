"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { BangladeshGeoCanvas } from "@/components/jhamela/bangladesh-geo-canvas";
import { JhamelaScoreBadge } from "@/components/jhamela/jhamela-score-badge";
import { ReportCard } from "@/components/jhamela/report-card";
import { trackGrowthEvent } from "@/lib/analytics";
import type { MapSummaryDTO, MapLocationSummaryDTO, ReportDTO } from "@/lib/types";
import { MapPin, TrendingUp, AlertTriangle, Users, Filter, Loader2, ArrowRight, CheckCircle2, Search } from "lucide-react";

export function BangladeshMapView() {
  const { t, locale } = useLocale();
  const { startReport, selectedLocationSlug } = useApp();

  const [period, setPeriod] = React.useState<"all" | "30d" | "7d">("all");
  const [data, setData] = React.useState<MapSummaryDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedDivId, setSelectedDivId] = React.useState<string>("div_dhaka");
  const [districtSearch, setDistrictSearch] = React.useState("");
  const [divisionReports, setDivisionReports] = React.useState<ReportDTO[]>([]);
  const [reportsLoading, setReportsLoading] = React.useState(false);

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

  // Fetch real approved reports when division selected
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

        {/* Time period filter tabs */}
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
      </div>

      {/* High-Information-Density 8-Division Interactive Selector Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
            বিভাগ অনুযায়ী অভিজ্ঞতা ও ঝামেলা ইনটেলিজেন্স
          </h2>
          <span className="font-body-bn text-xs text-[var(--fg-muted)]">
            যে কোনো বিভাগে ক্লিক করে বিশ্লেষণ দেখুন
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(data?.divisions || []).map((div) => {
            const isSelected = selectedDivId === div.id;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => {
                  setSelectedDivId(div.id);
                  setDistrictSearch("");
                }}
                className={`brutal-card-sm p-3 text-left transition-all group flex flex-col justify-between ${
                  isSelected
                    ? "bg-[var(--brand-primary)] text-white border-black shadow-hard"
                    : "bg-[var(--bg-surface)] text-[var(--fg-primary)] hover:border-[var(--brand-accent)] hover:shadow-hard-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-body-bn text-sm font-bold flex items-center gap-1">
                      📍 {div.nameBn}
                    </span>
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)] animate-pulse" />
                    )}
                  </div>
                  <div className={`font-latin text-xs ${isSelected ? "text-white/80" : "text-[var(--fg-muted)]"}`}>
                    {toBnDigits(div.reportCount)} রিপোর্ট
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-[var(--border-strong)]/20 flex items-center justify-between text-[11px] font-bold font-body-bn">
                  <span>ঝামেলা স্কোর:</span>
                  <span className={`px-1.5 py-0.5 rounded font-latin ${isSelected ? "bg-white/20 text-white" : "bg-[var(--bg-canvas)] text-[var(--fg-primary)]"}`}>
                    {div.jhamelaScore != null ? `${toBnDigits(div.jhamelaScore)}/১০` : "—"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {loading && !data ? (
        <div className="flex h-96 items-center justify-center brutal-card">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-accent)]" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Interactive Map Visual (Left 5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <BangladeshGeoCanvas
              divisions={data?.divisions || []}
              selectedDivisionId={selectedDivId}
              onSelectDivision={(id) => {
                setSelectedDivId(id);
                setDistrictSearch("");
              }}
            />
          </div>

          {/* Selected Division Intelligence Card (Right 7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            {selectedDivision ? (
              <div className="brutal-card p-6 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-5">
                <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--border-strong)]/20 pb-4">
                  <div>
                    <span className="text-xs font-bold font-body-bn text-[var(--brand-accent)] uppercase">
                      নির্বাচিত বিভাগ
                    </span>
                    <h2 className="font-display-bn text-2xl sm:text-3xl font-bold text-[var(--fg-primary)] mt-0.5">
                      📍 {selectedDivision.nameBn} বিভাগ
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="font-latin text-2xl sm:text-3xl font-black text-[var(--brand-primary)]">
                      {toBnDigits(selectedDivision.reportCount)}
                    </span>
                    <span className="block font-body-bn text-[10px] text-[var(--fg-muted)]">মোট রিপোর্ট</span>
                  </div>
                </div>

                {/* Score badge */}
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
                      {selectedDivision.mostCommonIssueBn || "পর্যাপ্ত তথ্য সংগ্রহাধীন"}
                    </p>
                  </div>

                  <div className="p-3 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--brand-primary)] mb-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {t("map.trending")}
                    </div>
                    <p className="text-sm font-bold text-[var(--fg-primary)]">
                      {selectedDivision.trendingIssueBn || "পর্যাপ্ত তথ্য সংগ্রহাধীন"}
                    </p>
                  </div>
                </div>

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

                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {matchingDistricts.map((dst) => (
                      <div
                        key={dst.id}
                        className="flex items-center justify-between p-2 bg-[var(--bg-muted-surface)] border border-[var(--border-strong)] rounded text-xs font-body-bn"
                      >
                        <span className="font-bold">{dst.nameBn}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-latin text-[11px] text-[var(--fg-muted)]">
                            {toBnDigits(dst.reportCount)}
                          </span>
                          <span className="font-latin text-[10px] font-bold px-1.5 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded">
                            {dst.jhamelaScore != null ? `${toBnDigits(dst.jhamelaScore)}` : "—"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="pt-2 border-t-2 border-[var(--border-strong)]/20">
                  <button
                    onClick={() => startReport(null)}
                    className="w-full brutal-btn bg-[var(--brand-accent)] px-4 py-2.5 text-xs font-bold font-body-bn text-white flex items-center justify-center gap-2 shadow-hard-sm"
                  >
                    <span>{selectedDivision.nameBn} বিভাগে আপনার অভিজ্ঞতা জানান</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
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
                  {selectedDivision?.nameBn} বিভাগে এখনো কোনো বিস্তারিত পাবলিক রিপোর্ট নেই। আপনার অভিজ্ঞতা শেয়ার করে শুরু করুন!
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
    </div>
  );
}
