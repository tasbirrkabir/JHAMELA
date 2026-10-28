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
  Building2,
  Info, 
  PlusCircle, 
  Home,
  ChevronDown,
  Layers,
  ShieldCheck,
  Tag,
  BookOpen
} from "lucide-react";
import { useSavedItems } from "@/lib/use-saved-items";

export function Header() {
  const { locale, toggleLocale, t } = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);
  const [mobileExpandedSection, setMobileExpandedSection] = React.useState<string | null>("intel");
  const { savedItems } = useSavedItems();

  const navRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside or escape key
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close dropdown on route change
  React.useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [pathname]);

  const toggleDropdown = (name: string) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const intelItems = [
    {
      href: "/map",
      label: locale === "bn" ? "ঝামেলা ম্যাপ" : "Jhamela Map",
      desc: locale === "bn" ? "সারা দেশের ৬৪ জেলার ভোগান্তি ও কার্ড এক্সপোর্ট" : "Geographic intelligence & 64 districts map",
      icon: Compass,
      badge: "লাইভ ম্যাপ",
    },
    {
      href: "/reports",
      label: locale === "bn" ? "গণঅভিজ্ঞতা ও ফিড" : "Citizen Reports",
      desc: locale === "bn" ? "নাগরিকদের সরাসরি ও অনুমোদিত বাস্তব অভিজ্ঞতার ফিড" : "Real citizen submitted experiences feed",
      icon: FileText,
    },
    {
      href: "/issues",
      label: locale === "bn" ? "সমস্যা ও ট্রেন্ড" : "Issue Clusters",
      desc: locale === "bn" ? "বারবার ঘটে চলা ভোগান্তি ও ভুক্তভোগী ক্লাস্টার" : "Active problem patterns & victim clusters",
      icon: Flame,
    },
    {
      href: "/weekly-report",
      label: locale === "bn" ? "সাপ্তাহিক রিপোর্ট" : "Weekly Digest",
      desc: locale === "bn" ? "গত ৭ দিনের পাবলিক ইনটেলিজেন্স ও শীর্ষ র‍্যাংকিং" : "7-day public intelligence summary & ranking",
      icon: BarChart3,
    },
  ];

  const serviceItems = [
    {
      href: "/services",
      label: locale === "bn" ? "সকল নাগরিক সেবা" : "All Services",
      desc: locale === "bn" ? "পাসপোর্ট, বিআরটিএ, এনআইডি সহ সকল সরকারি সেবা" : "Passports, BRTA, NID, and public services",
      icon: Briefcase,
    },
    {
      href: "/categories",
      label: locale === "bn" ? "সেবা ক্যাটাগরি" : "Service Categories",
      desc: locale === "bn" ? "বিভাগভিত্তিক নাগরিক সেবা অনুসন্ধান ও ব্রাউজিং" : "Browse by ministry and service sector",
      icon: Tag,
    },
  ];

  const isIntelActive = intelItems.some((item) => pathname.startsWith(item.href));
  const isServicesActive = serviceItems.some((item) => pathname.startsWith(item.href));

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-canvas)] border-b-[3px] border-brutal" ref={navRef}>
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

        {/* Desktop Navigation with Drop-downs */}
        <nav className="hidden items-center gap-1.5 lg:gap-2.5 md:flex" aria-label="Primary">
          {/* Home Link */}
          <Link
            href="/"
            className={`font-body-bn text-xs lg:text-sm font-bold px-2.5 py-1.5 rounded transition-all flex items-center gap-1 ${
              pathname === "/"
                ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            <span>{t("nav.home")}</span>
          </Link>

          {/* 1. Public Intelligence Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("intel")}
              onMouseEnter={() => setOpenDropdown("intel")}
              aria-expanded={openDropdown === "intel"}
              className={`font-body-bn text-xs lg:text-sm font-bold px-2.5 py-1.5 rounded transition-all flex items-center gap-1 ${
                isIntelActive || openDropdown === "intel"
                  ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                  : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              <span>{locale === "bn" ? "পাবলিক ইনটেলিজেন্স" : "Intelligence"}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openDropdown === "intel" ? "rotate-180" : ""}`} />
            </button>

            {openDropdown === "intel" && (
              <div 
                onMouseLeave={() => setOpenDropdown(null)}
                className="absolute left-0 top-full mt-1.5 w-80 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-hard z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="px-2 py-1 text-[10px] font-bold font-body-bn uppercase text-[var(--fg-muted)] border-b border-[var(--border-strong)]/20 mb-1">
                  {locale === "bn" ? "নাগরিক উপাত্ত ও ট্রেন্ড" : "Public Data & Insights"}
                </div>
                <div className="space-y-1">
                  {intelItems.map((item) => {
                    const active = pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`p-2 rounded-md block transition-colors ${
                          active
                            ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/40"
                            : "hover:bg-[var(--bg-canvas)] text-[var(--fg-primary)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-bold font-body-bn text-xs sm:text-sm">
                            <Icon className="h-4 w-4 text-[var(--brand-accent)] shrink-0" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span className="px-1.5 py-0.2 rounded bg-[var(--brand-accent)] text-white text-[9px] font-bold font-body-bn">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="font-body-bn text-[11px] text-[var(--fg-muted)] mt-0.5 pl-6 leading-tight">
                          {item.desc}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Services & Guides Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleDropdown("services")}
              onMouseEnter={() => setOpenDropdown("services")}
              aria-expanded={openDropdown === "services"}
              className={`font-body-bn text-xs lg:text-sm font-bold px-2.5 py-1.5 rounded transition-all flex items-center gap-1 ${
                isServicesActive || openDropdown === "services"
                  ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                  : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
              }`}
            >
              <Briefcase className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              <span>{locale === "bn" ? "সেবা ও গাইড" : "Services"}</span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openDropdown === "services" ? "rotate-180" : ""}`} />
            </button>

            {openDropdown === "services" && (
              <div 
                onMouseLeave={() => setOpenDropdown(null)}
                className="absolute left-0 top-full mt-1.5 w-72 rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-hard z-50 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="px-2 py-1 text-[10px] font-bold font-body-bn uppercase text-[var(--fg-muted)] border-b border-[var(--border-strong)]/20 mb-1">
                  {locale === "bn" ? "প্রস্তুতি ও গাইড" : "Preparation & Guides"}
                </div>
                <div className="space-y-1">
                  {serviceItems.map((item) => {
                    const active = pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`p-2 rounded-md block transition-colors ${
                          active
                            ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/40"
                            : "hover:bg-[var(--bg-canvas)] text-[var(--fg-primary)]"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold font-body-bn text-xs sm:text-sm">
                          <Icon className="h-4 w-4 text-[var(--brand-accent)] shrink-0" />
                          <span>{item.label}</span>
                        </div>
                        <p className="font-body-bn text-[11px] text-[var(--fg-muted)] mt-0.5 pl-6 leading-tight">
                          {item.desc}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 3. Workplace Link */}
          <Link
            href="/workplace"
            className={`font-body-bn text-xs lg:text-sm font-bold px-2.5 py-1.5 rounded transition-all flex items-center gap-1.5 ${
              pathname.startsWith("/workplace")
                ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
            }`}
          >
            <Building2 className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>{locale === "bn" ? "কর্মক্ষেত্র" : "Workplace"}</span>
            <span className="px-1.5 py-0.2 rounded bg-black text-white text-[9px] font-bold font-mono">
              NEW
            </span>
          </Link>

          {/* 4. Saved Items Link */}
          <Link
            href="/saved"
            className={`font-body-bn text-xs lg:text-sm font-bold px-2.5 py-1.5 rounded transition-all flex items-center gap-1.5 relative ${
              pathname.startsWith("/saved")
                ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
            }`}
            title="সংরক্ষিত অভিজ্ঞতা ও গাইড"
          >
            <Bookmark className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            <span>{t("nav.saved")}</span>
            {savedItems.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[var(--brand-accent)] text-white text-[10px] font-latin font-bold leading-tight">
                {savedItems.length}
              </span>
            )}
          </Link>

          {/* 4. About Link */}
          <Link
            href="/about"
            className={`font-body-bn text-xs lg:text-sm font-bold px-2.5 py-1.5 rounded transition-all flex items-center gap-1 ${
              pathname.startsWith("/about")
                ? "bg-[var(--brand-primary)] text-white shadow-hard-xs"
                : "text-[var(--fg-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--bg-muted-surface)]"
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            <span>{t("nav.about")}</span>
          </Link>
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

      {/* Mobile Drawer (Organized Accordion / Grouped) */}
      {mobileOpen && (
        <div className="border-t-2 border-brutal bg-[var(--bg-surface)] md:hidden animate-in slide-in-from-top-2 duration-200 max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col gap-2 p-4 font-body-bn">
            {/* Home */}
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 p-2.5 rounded font-bold text-sm border-b border-[var(--border-strong)]/15 ${
                pathname === "/" ? "bg-[var(--brand-primary)] text-white" : "text-[var(--fg-primary)]"
              }`}
            >
              <Home className="h-4 w-4" />
              <span>{t("nav.home")}</span>
            </Link>

            {/* Public Intelligence Group */}
            <div className="rounded-lg border border-[var(--border-strong)]/30 bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-[var(--fg-muted)] px-1 flex items-center justify-between">
                <span>{locale === "bn" ? "পাবলিক ইনটেলিজেন্স" : "Public Intelligence"}</span>
                <Compass className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              </div>
              <div className="space-y-1 pt-1">
                {intelItems.map((item) => {
                  const active = pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between p-2 rounded text-xs font-bold transition-colors ${
                        active
                          ? "bg-[var(--brand-primary)] text-white"
                          : "text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`h-3.5 w-3.5 ${active ? "text-white" : "text-[var(--brand-accent)]"}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-1.5 py-0.2 rounded bg-[var(--brand-accent)] text-white text-[9px]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Services & Guides Group */}
            <div className="rounded-lg border border-[var(--border-strong)]/30 bg-[var(--bg-canvas)] p-2.5 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-[var(--fg-muted)] px-1 flex items-center justify-between">
                <span>{locale === "bn" ? "সেবা ও গাইড" : "Services & Guides"}</span>
                <Briefcase className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              </div>
              <div className="space-y-1 pt-1">
                {serviceItems.map((item) => {
                  const active = pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between p-2 rounded text-xs font-bold transition-colors ${
                        active
                          ? "bg-[var(--brand-primary)] text-white"
                          : "text-[var(--fg-primary)] hover:bg-[var(--bg-surface)]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={`h-3.5 w-3.5 ${active ? "text-white" : "text-[var(--brand-accent)]"}`} />
                        <span>{item.label}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Workplace Link */}
            <Link
              href="/workplace"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded font-bold text-sm border-b border-[var(--border-strong)]/15 ${
                pathname.startsWith("/workplace") ? "bg-[var(--brand-primary)] text-white" : "text-[var(--fg-primary)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[var(--brand-accent)]" />
                <span>{locale === "bn" ? "কর্মক্ষেত্র ও অফিসের আসল খবর" : "Workplace Experiences"}</span>
              </div>
              <span className="px-1.5 py-0.2 rounded bg-black text-white text-[9px] font-bold font-mono">
                NEW
              </span>
            </Link>

            {/* Saved */}
            <Link
              href="/saved"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded font-bold text-sm border-b border-[var(--border-strong)]/15 ${
                pathname.startsWith("/saved") ? "bg-[var(--brand-primary)] text-white" : "text-[var(--fg-primary)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[var(--brand-accent)]" />
                <span>{t("nav.saved")}</span>
              </div>
              {savedItems.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[var(--brand-accent)] text-white text-xs font-bold">
                  {savedItems.length}
                </span>
              )}
            </Link>

            {/* About */}
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2 p-2.5 rounded font-bold text-sm border-b border-[var(--border-strong)]/15 ${
                pathname.startsWith("/about") ? "bg-[var(--brand-primary)] text-white" : "text-[var(--fg-primary)]"
              }`}
            >
              <Info className="h-4 w-4" />
              <span>{t("nav.about")}</span>
            </Link>

            {/* Primary CTA */}
            <div className="pt-2 mt-1">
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
