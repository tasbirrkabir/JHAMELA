"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { toBnDigits } from "@/components/jhamela/ui-primitives";
import type { JhamelaScoreDTO } from "@/lib/types";
import { AlertTriangle, ShieldAlert, CheckCircle2, Info } from "lucide-react";

interface JhamelaScoreBadgeProps {
  score: number | null | undefined;
  reportCount?: number;
  showDetails?: boolean;
  size?: "sm" | "md" | "lg";
}

export function JhamelaScoreBadge({
  score,
  reportCount = 0,
  showDetails = false,
  size = "md",
}: JhamelaScoreBadgeProps) {
  const { t, locale } = useLocale();

  if (score == null || (reportCount > 0 && reportCount < 2)) {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 border-2 border-[var(--border-strong)] rounded-md bg-[var(--bg-muted-surface)] text-xs font-bold font-body-bn text-[var(--fg-muted)]">
        <Info className="h-3.5 w-3.5" />
        <span>{t("score.collecting")}</span>
      </div>
    );
  }

  const rounded = Math.round(score * 10) / 10;
  const isHigh = rounded >= 7.0;
  const isMedium = rounded >= 3.5 && rounded < 7.0;

  const bgStyle = isHigh
    ? "bg-[var(--state-danger)]/15 border-[var(--state-danger)] text-[var(--state-danger)]"
    : isMedium
    ? "bg-[var(--state-warning)]/15 border-[var(--state-warning)] text-[#B45309] dark:text-[#FBBF24]"
    : "bg-[var(--state-success)]/15 border-[var(--state-success)] text-[var(--state-success)]";

  const meterColor = isHigh
    ? "bg-[var(--state-danger)]"
    : isMedium
    ? "bg-[var(--state-warning)]"
    : "bg-[var(--state-success)]";

  const labelBn = isHigh ? t("score.high") : isMedium ? t("score.medium") : t("score.low");

  if (size === "sm") {
    return (
      <div className={`inline-flex items-center gap-1 px-2 py-0.5 border-2 rounded font-latin text-xs font-black shadow-hard-sm ${bgStyle}`}>
        <span>{toBnDigits(rounded)}/১০</span>
        <span className="font-body-bn text-[10px] font-bold">({labelBn})</span>
      </div>
    );
  }

  return (
    <div className="brutal-card p-4 bg-[var(--bg-surface)] text-[var(--fg-primary)] border-brutal shadow-hard">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold font-body-bn text-[var(--fg-muted)] uppercase tracking-wider">
            {isHigh ? <ShieldAlert className="h-4 w-4 text-[var(--state-danger)]" /> : isMedium ? <AlertTriangle className="h-4 w-4 text-[var(--state-warning)]" /> : <CheckCircle2 className="h-4 w-4 text-[var(--state-success)]" />}
            {t("score.title")}
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-latin text-3xl sm:text-4xl font-black text-[var(--fg-primary)]">
              {toBnDigits(rounded)}
            </span>
            <span className="font-latin text-sm font-bold text-[var(--fg-muted)]">/ ১০</span>
            <span className={`font-body-bn text-xs px-2.5 py-0.5 rounded-full border font-bold ${bgStyle}`}>
              {labelBn}
            </span>
          </div>
        </div>

        {reportCount > 0 && (
          <div className="font-body-bn text-right text-xs text-[var(--fg-muted)]">
            <span>{locale === "bn" ? `${toBnDigits(reportCount)}টি রিপোর্টের ভিত্তিতে` : `Based on ${reportCount} reports`}</span>
          </div>
        )}
      </div>

      {/* Visual meter bar */}
      <div className="mt-3">
        <div className="w-full bg-[var(--bg-muted-surface)] h-2.5 border border-[var(--border-strong)] rounded-full overflow-hidden flex">
          <div
            className={`h-full transition-all duration-500 ${meterColor}`}
            style={{ width: `${Math.min(100, Math.max(5, (rounded / 10) * 100))}%` }}
          />
        </div>
      </div>

      {/* Disclaimer */}
      <p className="mt-3 font-body-bn text-[11px] text-[var(--fg-muted)] leading-relaxed border-t border-[var(--border-strong)]/15 pt-2">
        {t("score.disclaimer")}
      </p>
    </div>
  );
}
