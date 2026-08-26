"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import { BangladeshGeoCanvas } from "@/components/jhamela/bangladesh-geo-canvas";
import { JhamelaScoreBadge } from "@/components/jhamela/jhamela-score-badge";
import { trackGrowthEvent } from "@/lib/analytics";
import type { MapSummaryDTO, MapLocationSummaryDTO } from "@/lib/types";
import { MapPin, TrendingUp, AlertTriangle, Users, Filter, Loader2, ArrowRight } from "lucide-react";

export function BangladeshMapView() {
  const { t, locale } = useLocale();
  const { startReport, selectedLocationSlug } = useApp();

  const [period, setPeriod] = React.useState<"all" | "30d" | "7d">("all");
  const [data, setData] = React.useState<MapSummaryDTO | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [selectedDivId, setSelectedDivId] = React.useState<string>("div_dhaka");
  const [districtSearch, setDistrictSearch] = React.useState("");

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

  const selectedDivision = data?.divisions.find((d) => d.id === selectedDivId) || data?.divisions[0];

  const matchingDistricts = (data?.districts || []).filter(
    (d) =>
      d.divisionId === selectedDivId &&
      (districtSearch === "" ||
        d.nameBn.toLowerCase().includes(districtSearch.toLowerCase()) ||
        d.nameEn.toLowerCase().includes(districtSearch.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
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

      {loading && !data ? (
        <div className="flex h-96 items-center justify-center brutal-card">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-accent)]" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive D3 Geo Map Canvas (Left 7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <BangladeshGeoCanvas
              divisions={data?.divisions || []}
              selectedDivisionId={selectedDivId}
              onSelectDivision={(id) => {
                setSelectedDivId(id);
                setDistrictSearch("");
              }}
            />

            {/* Quick Division Selector Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {(data?.divisions || []).map((div) => (
                <button
                  key={div.id}
                  onClick={() => setSelectedDivId(div.id)}
                  className={`brutal-btn px-2.5 py-1 text-xs font-bold font-body-bn transition-all ${
                    selectedDivId === div.id
                      ? "bg-[var(--brand-primary)] text-white"
                      : "bg-[var(--bg-surface)] text-[var(--fg-primary)]"
                  }`}
                >
                  {div.nameBn}
                  <span className="font-latin text-[10px] opacity-75 ml-1">
                    ({toBnDigits(div.reportCount)})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Division / District Intelligence Card (Right 5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            {selectedDivision ? (
              <div className="brutal-card p-5 bg-[var(--bg-surface)] border-brutal shadow-hard space-y-4">
                <div className="flex items-start justify-between gap-3 border-b-2 border-[var(--border-strong)]/20 pb-3">
                  <div>
                    <span className="text-xs font-bold font-body-bn text-[var(--fg-muted)] uppercase">
                      বিভাগীয় ইনটেলিজেন্স
                    </span>
                    <h2 className="font-display-bn text-2xl font-bold text-[var(--fg-primary)]">
                      📍 {selectedDivision.nameBn} বিভাগ
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="font-latin text-2xl font-black text-[var(--brand-primary)]">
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
                <div className="space-y-2.5 font-body-bn text-xs">
                  <div className="p-2.5 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--brand-accent)] mb-0.5">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {t("map.mostCommon")}
                    </div>
                    <p className="text-sm font-semibold text-[var(--fg-primary)]">
                      {selectedDivision.mostCommonIssueBn}
                    </p>
                  </div>

                  <div className="p-2.5 bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded">
                    <div className="flex items-center gap-1.5 font-bold text-[var(--brand-primary)] mb-0.5">
                      <TrendingUp className="h-3.5 w-3.5" />
                      {t("map.trending")}
                    </div>
                    <p className="text-sm font-semibold text-[var(--fg-primary)]">
                      {selectedDivision.trendingIssueBn}
                    </p>
                  </div>
                </div>

                {/* Districts Filter & List */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display-bn text-sm font-bold text-[var(--fg-primary)]">
                      {selectedDivision.nameBn} বিভাগের জেলাসমূহ
                    </span>
                    <input
                      type="text"
                      value={districtSearch}
                      onChange={(e) => setDistrictSearch(e.target.value)}
                      placeholder="জেলা খুঁজুন..."
                      className="text-xs p-1 px-2 border border-[var(--border-strong)] rounded bg-[var(--bg-canvas)] max-w-[120px]"
                    />
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {matchingDistricts.map((dst) => (
                      <div
                        key={dst.id}
                        className="flex items-center justify-between p-2 bg-[var(--bg-muted-surface)] border border-[var(--border-strong)] rounded text-xs font-body-bn"
                      >
                        <span className="font-bold">{dst.nameBn}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-latin text-xs text-[var(--fg-muted)]">
                            {toBnDigits(dst.reportCount)} অভিজ্ঞতা
                          </span>
                          <span className="font-latin text-xs font-bold px-1.5 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded">
                            {dst.jhamelaScore ? `${toBnDigits(dst.jhamelaScore)}/১০` : "—"}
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
                    className="w-full brutal-btn bg-[var(--brand-accent)] px-4 py-2.5 text-xs font-bold font-body-bn text-white flex items-center justify-center gap-2"
                  >
                    <span>{selectedDivision.nameBn} বিভাগের অভিজ্ঞতা জানান</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
