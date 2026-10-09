"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { BRAND } from "@/lib/i18n";
import { Menu, X, Bookmark } from "lucide-react";
import { useSavedItems } from "@/lib/use-saved-items";

export function Header() {
  const { locale, toggleLocale, t } = useLocale();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { savedItems } = useSavedItems();

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-canvas)] border-b-[3px] border-brutal">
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

        {/* Desktop nav — Clean original navigation matching brand design */}
        <nav className="hidden items-center gap-3 sm:flex" aria-label="Primary">
          <Link
            href="/"
            className="font-body-bn rounded px-2 py-1 text-sm font-semibold transition-colors hover:text-[var(--brand-primary)]"
          >
            {t("nav.home")}
          </Link>
          <Link
            href="/services"
            className="font-body-bn rounded px-2 py-1 text-sm font-semibold transition-colors hover:text-[var(--brand-primary)]"
          >
            {locale === "bn" ? "সেবা সমূহ" : "Services"}
          </Link>
          <Link
            href="/saved"
            className="font-body-bn rounded px-2 py-1 text-sm font-semibold transition-colors hover:text-[var(--brand-primary)] flex items-center gap-1 relative"
            title="সংরক্ষিত আইটেম"
          >
            <Bookmark className="h-4 w-4 text-[var(--brand-accent)]" />
            <span>{locale === "bn" ? "সংরক্ষিত" : "Saved"}</span>
            {savedItems.length > 0 && (
              <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" />
            )}
          </Link>
          <Link
            href="/about"
            className="font-body-bn rounded px-2 py-1 text-sm font-semibold transition-colors hover:text-[var(--brand-primary)]"
          >
            {t("nav.about")}
          </Link>
          <button
            onClick={toggleLocale}
            className="brutal-btn bg-[var(--bg-surface)] px-3 py-1 font-latin text-sm font-bold text-[var(--fg-primary)]"
            aria-label={locale === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন"}
          >
            {locale === "bn" ? "EN" : "বাংলা"}
          </button>
          <Link
            href="/share"
            className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 font-body-bn text-sm font-bold text-white shadow-hard-sm"
          >
            {t("nav.report")}
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="brutal-btn bg-[var(--bg-surface)] p-2 sm:hidden flex items-center justify-center"
          aria-label="Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Red diagonal brutalist stripe banner under header */}
      <div className="brutal-stripes h-1.5 w-full" aria-hidden="true" />

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t-2 border-brutal bg-[var(--bg-surface)] sm:hidden">
          <div className="flex flex-col gap-2 p-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold"
            >
              {t("nav.home")}
            </Link>
            <Link
              href="/map"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold"
            >
              {t("nav.map")}
            </Link>
            <Link
              href="/weekly-report"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold"
            >
              {t("nav.weekly")}
            </Link>
            <Link
              href="/reports"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold"
            >
              {locale === "bn" ? "সকল অভিজ্ঞতা" : "All Reports"}
            </Link>
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold"
            >
              {locale === "bn" ? "সেবা সমূহ" : "Services"}
            </Link>
            <Link
              href="/saved"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold flex items-center justify-between"
            >
              <div className="flex items-center gap-1.5">
                <Bookmark className="h-4 w-4 text-[var(--brand-accent)]" />
                <span>{locale === "bn" ? "সংরক্ষিত অভিজ্ঞতা ও গাইড" : "Saved Items"}</span>
              </div>
              {savedItems.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold">
                  {savedItems.length}
                </span>
              )}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="font-body-bn border-b border-[var(--border-strong)]/20 pb-2 text-base font-semibold"
            >
              {t("nav.about")}
            </Link>
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  toggleLocale();
                  setMobileOpen(false);
                }}
                className="brutal-btn bg-[var(--bg-canvas)] px-3 py-1.5 font-latin text-sm font-bold text-[var(--fg-primary)]"
              >
                {locale === "bn" ? "English Version" : "বাংলা সংস্করণ"}
              </button>
              <Link
                href="/share"
                onClick={() => setMobileOpen(false)}
                className="brutal-btn bg-[var(--brand-accent)] px-4 py-2 font-body-bn text-sm font-bold text-white shadow-hard-sm"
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
