"use client";

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";
import { Menu, X } from "lucide-react";

export function Header() {
  const { locale, toggleLocale, t } = useLocale();
  const { goHome, startReport, openAbout, openMap, openWeekly } = useApp();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-brutal bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <button
          onClick={goHome}
          className="flex items-center gap-2 transition-transform hover:-translate-y-0.5"
          aria-label={`${BRAND.nameBn} — ${BRAND.nameEn}`}
        >
          <img src="/brand/jhamela-mark.svg" alt="" className="h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          <span className="font-display-bn text-2xl leading-none text-[var(--brand-primary)] sm:text-3xl">
            {BRAND.nameBn}
          </span>
        </button>

        {/* Desktop nav — PUBLIC ONLY */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          <NavButton onClick={goHome}>{t("nav.home")}</NavButton>
          <NavButton onClick={() => openMap()}>{t("nav.map")}</NavButton>
          <NavButton onClick={openWeekly}>{t("nav.weekly")}</NavButton>
          <NavButton onClick={openAbout}>{t("nav.about")}</NavButton>
          <button
            onClick={toggleLocale}
            className="brutal-btn bg-[var(--bg-surface)] px-3 py-1.5 font-latin text-sm text-[var(--fg-primary)]"
            aria-label={locale === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন"}
          >
            <span className="font-latin">{locale === "bn" ? "EN" : "বাংলা"}</span>
          </button>
          <button
            onClick={() => startReport(null)}
            className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-sm font-bold text-white shadow-hard-sm"
          >
            {t("nav.report")}
          </button>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="brutal-btn bg-[var(--bg-surface)] p-2 md:hidden flex items-center justify-center"
          aria-label="Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu — PUBLIC ONLY */}
      {mobileOpen && (
        <div className="border-t-[3px] border-brutal bg-[var(--bg-surface)] md:hidden">
          <div className="flex flex-col gap-2 p-4">
            <MobileNavButton onClick={() => { goHome(); setMobileOpen(false); }}>
              {t("nav.home")}
            </MobileNavButton>
            <MobileNavButton onClick={() => { openMap(); setMobileOpen(false); }}>
              {t("nav.map")}
            </MobileNavButton>
            <MobileNavButton onClick={() => { openWeekly(); setMobileOpen(false); }}>
              {t("nav.weekly")}
            </MobileNavButton>
            <MobileNavButton onClick={() => { openAbout(); setMobileOpen(false); }}>
              {t("nav.about")}
            </MobileNavButton>
            <div className="flex gap-2">
              <button
                onClick={toggleLocale}
                className="brutal-btn flex-1 bg-[var(--bg-canvas)] px-3 py-2 text-sm font-latin"
              >
                {locale === "bn" ? "English" : "বাংলা"}
              </button>
              <button
                onClick={() => { startReport(null); setMobileOpen(false); }}
                className="brutal-btn flex-1 bg-[var(--brand-accent)] px-4 py-2 text-sm font-bold text-white"
              >
                {t("nav.report")}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function NavButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)] focus-visible:bg-[var(--bg-muted-surface)] ${className}`}
    >
      {children}
    </button>
  );
}

function MobileNavButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="font-body-bn border-b-2 border-[var(--border-strong)]/20 px-2 py-3 text-left text-base font-semibold"
    >
      {children}
    </button>
  );
}
