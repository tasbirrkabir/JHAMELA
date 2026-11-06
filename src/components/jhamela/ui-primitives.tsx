"use client";

import * as React from "react";
import type { SufficiencyState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/locale-provider";
import { Check, AlertTriangle, AlertCircle } from "lucide-react";

// Format BDT amount for display
export function formatBdt(amount: number | null, locale: "bn" | "en"): string {
  if (amount == null) return "-";
  const num = new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(amount);
  return `৳${num}`;
}

// Convert latin digits to Bengali numerals
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export function toBnDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatNumber(n: number | null | undefined, locale: "bn" | "en"): string {
  if (n == null) return "-";
  const formatted = new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(n);
  return locale === "bn" ? toBnDigits(formatted) : formatted;
}

export function formatPercent(rate: number | null, locale: "bn" | "en"): string {
  if (rate == null) return "-";
  const pct = Math.round(rate * 100);
  const num = locale === "bn" ? toBnDigits(pct) : String(pct);
  return `${num}%`;
}

// Relative time - pure function, takes a translate function + locale
export function relativeTime(
  iso: string,
  locale: "bn" | "en",
  t: (key: string, params?: Record<string, string | number>) => string
): string {
  const date = new Date(iso);
  const now = Date.now();
  const diffMs = now - date.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return t("card.relativeTime.recent");
  if (days < 7) return t("card.relativeTime.days", { n: locale === "bn" ? toBnDigits(days) : days });
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return t("card.relativeTime.weeks", { n: locale === "bn" ? toBnDigits(weeks) : weeks });
  }
  const months = Math.floor(days / 30);
  return t("card.relativeTime.months", { n: locale === "bn" ? toBnDigits(months) : months });
}

// ---------------------------------------------------------------------------
// Sufficiency badge
// ---------------------------------------------------------------------------
// (useLocale imported at top of file)

export function SufficiencyBadge({ state, className }: { state: SufficiencyState; className?: string }) {
  const { t } = useLocale();
  const styles: Record<SufficiencyState, string> = {
    insufficient: "bg-[var(--state-warning)]/20 border-[var(--state-warning)] text-[var(--state-warning)]",
    emerging: "bg-[var(--state-warning)]/30 border-[var(--state-warning)] text-[var(--state-warning)]",
    meaningful: "bg-[var(--state-success)]/20 border-[var(--state-success)] text-[var(--state-success)]",
  };
  return (
    <span className={cn("brutal-pill border-2", styles[state], className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {t(`sufficiency.${state}`)}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Stat card (cost / time / visits / etc.)
// ---------------------------------------------------------------------------
export function StatCard({
  label,
  value,
  sublabel,
  accent = false,
}: {
  label: string;
  value: string;
  sublabel?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={cn("brutal-card-sm p-4", accent && "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]")}>
      <div className={cn("font-body-bn text-xs font-semibold uppercase tracking-wide", accent ? "text-[var(--brand-primary-foreground)]/70" : "text-[var(--fg-muted)]")}>
        {label}
      </div>
      <div className={cn("font-latin mt-1 text-3xl font-extrabold leading-none", accent ? "text-[var(--brand-accent)]" : "text-[var(--fg-primary)]")}>
        {value}
      </div>
      {sublabel && (
        <div className={cn("font-body-bn mt-1 text-xs", accent ? "text-[var(--brand-primary-foreground)]/70" : "text-[var(--fg-muted)]")}>
          {sublabel}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hassle level indicator (qualitative, not numeric score - PRD §17)
// ---------------------------------------------------------------------------
export function HassleLevel({ level, sufficient }: { level: "low" | "medium" | "high" | "none"; sufficient: boolean }) {
  const { t } = useLocale();
  if (level === "none" || !sufficient) {
    return (
      <span className="brutal-pill border-2 border-[var(--fg-muted)] bg-[var(--bg-muted-surface)] text-[var(--fg-muted)]">
        {t("hassle.notEnoughData")}
      </span>
    );
  }
  const styles = {
    low: "bg-[var(--state-success)]/20 border-[var(--state-success)] text-[var(--state-success)]",
    medium: "bg-[var(--state-warning)]/30 border-[var(--state-warning)] text-[var(--state-warning)]",
    high: "bg-[var(--state-danger)]/20 border-[var(--state-danger)] text-[var(--state-danger)]",
  };
  return (
    <span className={cn("brutal-pill border-2 font-bold inline-flex items-center gap-1", styles[level])}>
      {level === "low" ? (
        <Check className="h-3 w-3" />
      ) : level === "medium" ? (
        <AlertCircle className="h-3 w-3" />
      ) : (
        <AlertTriangle className="h-3 w-3" />
      )}
      <span>{t(`hassle.${level}`)}</span>
    </span>
  );
}
