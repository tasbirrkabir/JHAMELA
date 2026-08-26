"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { BRAND } from "@/lib/i18n";
import { Menu, X } from "lucide-react";

export function Header() {
  const { locale, toggleLocale, t } = useLocale();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-brutal bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 transition-transform hover:-translate-y-0.5"
          aria-label={`${BRAND.nameBn} — ${BRAND.nameEn}`}
        >
          <img src="/brand/jhamela-mark.svg" alt="" className="h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          <span className="font-display-bn text-2xl leading-none text-[var(--brand-primary)] sm:text-3xl">
            {BRAND.nameBn}
          </span>
        </Link>

        {/* Desktop nav — PUBLIC ONLY */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          <Link
            href="/"
            className="font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)]"
          >
            {t("nav.home")}
          </Link>
          <Link
            href="/map"
            className="font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)]"
          >
            {t("nav.map")}
          </Link>
          <Link
            href="/weekly-report"
            className="font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)]"
          >
            {t("nav.weekly")}
          </Link>
          <Link
            href="/reports"
            className="font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)]"
          >
            {locale === "bn" ? "অভিজ্ঞতা" : "Reports"}
          </Link>
          <Link
            href="/services"
            className="font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)]"
          >
            {locale === "bn" ? "সেবা সমূহ" : "Services"}
          </Link>
          <Link
            href="/about"
            className="font-body-bn rounded px-3 py-2 text-sm font-semibold transition-colors hover:bg-[var(--bg-muted-surface)]"
          >
            {t("nav.about")}
          </Link>
          <button
            onClick={toggleLocale}
            className="brutal-btn bg-[var(--bg-surface)] px-3 py-1.5 font-latin text-sm text-[var(--fg-primary)] ml-1"
            aria-label={locale === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন"}
          >
            <span className="font-latin">{locale === "bn" ? "EN" : "বাংলা"}</span>
          </button>
          <Link
            href="/share"
            className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 text-sm font-bold text-white shadow-hard-sm ml-1"
          >
            {t("nav.report")}
          </Link>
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

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t-[3px] border-brutal bg-[var(--bg-surface)] md:hidden">
          <div className="flex flex-col gap-1 p-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 px-2 py-2.5 text-left text-base font-semibold"
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/map"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 px-2 py-2.5 text-left text-base font-semibold"
            >
              {t("nav.map")}
            </Link>
            <Link
              href="/weekly-report"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 px-2 py-2.5 text-left text-base font-semibold"
            >
              {t("nav.weekly")}
            </Link>
            <Link
              href="/reports"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 px-2 py-2.5 text-left text-base font-semibold"
            >
              {locale === "bn" ? "সকল অভিজ্ঞতা" : "All Reports"}
            </Link>
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 px-2 py-2.5 text-left text-base font-semibold"
            >
              {locale === "bn" ? "সেবা সমূহ" : "Services"}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 px-2 py-2.5 text-left text-base font-semibold"
            >
              {t("nav.about")}
            </Link>
            <div className="flex gap-2 pt-2">
              <button
                onClick={toggleLocale}
                className="brutal-btn flex-1 bg-[var(--bg-canvas)] px-3 py-2 text-sm font-latin"
              >
                {locale === "bn" ? "English" : "বাংলা"}
              </button>
              <Link
                href="/share"
                onClick={() => setMobileOpen(false)}
                className="brutal-btn flex-1 bg-[var(--brand-accent)] px-4 py-2 text-sm font-bold text-white text-center"
              >
                {t("nav.report")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
