"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { X, ExternalLink, Coffee } from "lucide-react";

const STORAGE_KEY = "jh_support_dismissed";
const SESSION_KEY = "jh_support_session_dismissed";
const DELAY_MS = 15000; // 15 seconds delay before gentle appearance

export function SupportPopup() {
  const { t, locale } = useLocale();
  const { view } = useApp();
  const [visible, setVisible] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    // Suppress if already dismissed permanently or in this session
    try {
      if (typeof window !== "undefined") {
        const isDismissed = localStorage.getItem(STORAGE_KEY) === "1";
        const isSessionDismissed = sessionStorage.getItem(SESSION_KEY) === "1";
        if (isDismissed || isSessionDismissed) {
          return;
        }
      }
    } catch {
      // Ignore localStorage errors (e.g. strict privacy mode)
    }

    // Gentle timer trigger
    const timer = setTimeout(() => {
      setVisible(true);
    }, DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  // Suppress on admin moderation view
  if (!mounted || !visible || view === "admin") {
    return null;
  }

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <aside
      aria-label={locale === "bn" ? "সাপোর্ট নোটিফিকেশন" : "Support notification"}
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-sm transition-all duration-300 ease-out animate-in fade-in slide-in-from-bottom-4"
    >
      <div className="brutal-card bg-[var(--bg-surface)] text-[var(--fg-primary)] p-4 sm:p-5 shadow-hard border-brutal relative">
        {/* Close Button */}
        <button
          onClick={dismiss}
          aria-label={t("common.close")}
          className="absolute top-3 right-3 p-1 text-[var(--fg-muted)] hover:text-[var(--fg-primary)] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header Badge */}
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] text-xs shrink-0 shadow-hard-sm">
            <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <h3 className="font-display-bn text-base font-bold text-[var(--fg-primary)] pr-6 leading-tight">
            {t("support.popup.title")}
          </h3>
        </div>

        {/* Body Text */}
        <p className="font-body-bn text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed mb-4">
          {t("support.popup.desc")}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t-2 border-[var(--border-strong)]/15">
          <button
            onClick={dismiss}
            className="font-body-bn text-xs font-semibold text-[var(--fg-muted)] hover:text-[var(--fg-primary)] hover:underline transition-colors"
          >
            {t("support.popup.dismiss")}
          </button>

          <a
            href="https://chakhawan.com/tasbirkabir"
            target="_blank"
            rel="noopener noreferrer"
            onClick={dismiss}
            className="brutal-btn inline-flex items-center gap-1.5 bg-[var(--brand-accent)] px-3.5 py-1.5 font-body-bn text-xs font-bold text-[var(--brand-accent-foreground)] hover:bg-[var(--brand-accent)]/90 shadow-hard-sm"
          >
            {t("support.popup.cta")}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </aside>
  );
}
