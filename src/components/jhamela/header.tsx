"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { BRAND } from "@/lib/i18n";
import { 
  Menu, 
  X, 
  Bookmark, 
  Compass, 
  Flame, 
  FileText, 
  BarChart3, 
  Briefcase, 
  Info, 
  PlusCircle, 
  Home
} from "lucide-react";
import { useSavedItems } from "@/lib/use-saved-items";

export function Header() {
  const { locale, toggleLocale, t } = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { savedItems } = useSavedItems();

  const navItems = [
    { href: "/", label: t("nav.home"), icon: Home, exact: true },
    { href: "/map", label: t("nav.map"), icon: Compass },
    { href: "/reports", label: t("nav.reports"), icon: FileText },
    { href: "/issues", label: t("nav.issues"), icon: Flame },
    { href: "/services", label: t("nav.services"), icon: Briefcase },
    { href: "/weekly-report", label: t("nav.weekly"), icon: BarChart3 },
    { 
      href: "/saved", 
      label: t("nav.saved"), 
      icon: Bookmark, 
      badge: savedItems.length > 0 ? savedItems.length : undefined 
    },
    { href: "/about", label: t("nav.about"), icon: Info },
  ];

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-canvas)] border-b-[3px] border-brutal">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 py-2.5">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 transition-transform hover:-translate-y-0.5 mr-1 lg:mr-2"
          aria-label={`${BRAND.nameBn} — ${BRAND.nameEn}`}
        >
          <img src="/brand/jhamela-mark.svg" alt="" className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true" />
          <span className="font-display-bn text-2xl font-black leading-none text-[var(--brand-primary)] sm:text-3xl">
            {BRAND.nameBn}
          </span>
        </Link>

        {/* Desktop nav — Complete, accessible, brand-styled navigation */}
        <nav className="hidden items-center gap-1 md:gap-1.5 lg:gap-2 xl:gap-2.5 md:flex" aria-label="Primary">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-body-bn text-xs lg:text-[13px] xl:text-sm font-bold px-2 py-1 rounded transition-all flex items-center gap-1 relative ${
                  active
                    ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                    : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-latin font-bold leading-tight ${
                    active ? "bg-[var(--brand-accent)] text-white" : "bg-[var(--brand-accent)] text-white"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            onClick={toggleLocale}
            className="brutal-btn bg-[var(--bg-surface)] px-2.5 py-1 font-latin text-xs lg:text-sm font-bold text-[var(--fg-primary)]"
            aria-label={locale === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন"}
          >
            {locale === "bn" ? "EN" : "বাংলা"}
          </button>
          <Link
            href="/share"
            className="brutal-btn bg-[var(--brand-accent)] px-3 lg:px-4 py-1.5 lg:py-2 font-body-bn text-xs lg:text-sm font-bold text-white shadow-hard-sm flex items-center gap-1.5 shrink-0"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>{t("nav.report")}</span>
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleLocale}
            className="brutal-btn bg-[var(--bg-surface)] px-2 py-1 font-latin text-xs font-bold text-[var(--fg-primary)]"
          >
            {locale === "bn" ? "EN" : "বাংলা"}
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="brutal-btn bg-[var(--bg-surface)] p-2 flex items-center justify-center"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Red diagonal brutalist stripe banner under header */}
      <div className="brutal-stripes h-1.5 w-full" aria-hidden="true" />

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t-2 border-brutal bg-[var(--bg-surface)] md:hidden animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-1 p-4 font-body-bn">
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between p-2.5 rounded font-bold text-sm border-b border-[var(--border-strong)]/15 transition-colors ${
                    active
                      ? "bg-[var(--brand-primary)] text-white"
                      : "text-[var(--fg-primary)] hover:bg-[var(--bg-canvas)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${active ? "text-white" : "text-[var(--brand-accent)]"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t-2 border-[var(--border-strong)]/20 flex flex-col gap-2">
              <Link
                href="/share"
                onClick={() => setMobileOpen(false)}
                className="brutal-btn bg-[var(--brand-accent)] px-4 py-2.5 font-body-bn text-sm font-bold text-white shadow-hard-sm text-center flex items-center justify-center gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{t("nav.report")}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
