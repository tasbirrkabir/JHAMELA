"use client";

import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";
import { ExternalLink, Heart } from "lucide-react";

export function Footer() {
  const { t, locale } = useLocale();
  const { openAbout, openPrivacy, openTerms, openGuidelines, openModerationPolicy, openMap, openWeekly } = useApp();

  return (
    <footer className="mt-auto border-t-[3px] border-brutal bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]">
      <div className="mx-auto max-w-6xl px-4 py-10">
        {/* Community Support Section */}
        <section aria-label={locale === "bn" ? "সাপোর্ট" : "Support"} className="mb-10">
          <div className="brutal-card bg-[var(--bg-surface)] text-[var(--fg-primary)] p-5 md:p-6 shadow-hard border-brutal">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Text & Primary Action */}
              <div className="flex-1 space-y-2 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border-2 border-[var(--border-strong)] rounded-full bg-[var(--bg-muted-surface)] text-xs font-bold font-body-bn text-[var(--fg-muted)]">
                  <Heart className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                  <span>{t("support.badge")}</span>
                </div>
                <h2 className="font-display-bn text-xl md:text-2xl font-bold leading-snug text-[var(--fg-primary)]">
                  {t("support.title")}
                </h2>
                <p className="font-body-bn text-sm text-[var(--fg-muted)] max-w-xl leading-relaxed">
                  {t("support.desc")}
                </p>
                <div className="pt-2">
                  <a
                    href="https://chakhawan.com/tasbirkabir"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brutal-btn inline-flex items-center gap-2 bg-[var(--brand-accent)] px-5 py-2.5 font-body-bn text-sm font-bold text-[var(--brand-accent-foreground)] hover:bg-[var(--brand-accent)]/90 shadow-hard-sm"
                  >
                    {t("support.cta")}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* QR Code Block */}
              <div className="flex flex-col items-center gap-2 text-center shrink-0 border-t-2 md:border-t-0 md:border-l-2 border-[var(--border-strong)]/20 pt-4 md:pt-0 md:pl-6">
                <span className="font-body-bn text-xs font-semibold text-[var(--fg-muted)]">
                  {t("support.qrTitle")}
                </span>
                <a
                  href="https://chakhawan.com/tasbirkabir"
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t("support.cta")}
                  className="group relative block bg-white p-2 border-2 border-[var(--border-strong)] rounded-md shadow-hard-sm transition-transform hover:-translate-y-0.5"
                >
                  <img
                    src="/brand/chakhawan-qr.svg"
                    alt="Chakhawan Support QR Code"
                    width={112}
                    height={112}
                    className="h-28 w-28 object-contain"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Navigation Grid */}
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand block */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <img src="/brand/jhamela-mark.svg" alt="" className="h-9 w-9" aria-hidden="true" />
              <div>
                <div className="font-display-bn text-2xl leading-none">
                  {BRAND.nameBn}
                </div>
                <div className="font-latin text-[10px] uppercase tracking-[0.2em] text-[var(--brand-primary-foreground)]/60">
                  {BRAND.nameEn}
                </div>
              </div>
            </div>
            <p className="font-body-bn text-sm text-[var(--brand-primary-foreground)]/85">
              {t("footer.tagline")}
            </p>
            <p className="font-body-bn text-xs text-[var(--brand-primary-foreground)]/65">
              {locale === "bn" ? "বাংলাদেশের জন্য তৈরি একটি স্বাধীন প্ল্যাটফর্ম।" : "An independent platform built for Bangladesh."}
            </p>
            {/* Crowd accent: 3 small figures echoing the brand mark */}
            <div className="flex gap-1.5 pt-1" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className="inline-block h-2 w-2 rounded-full bg-[var(--brand-accent)]" style={{ opacity: 1 - i * 0.15 }} />
              ))}
            </div>
          </div>

          {/* JHAMELA group */}
          <nav aria-label={locale === "bn" ? "ঝামেলা" : "JHAMELA"}>
            <h3 className="font-body-bn mb-3 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary-foreground)]/70">
              {BRAND.nameBn}
            </h3>
            <ul className="space-y-2 font-body-bn text-sm">
              <li>
                <FooterLink onClick={() => openMap()}>
                  {t("nav.map")}
                </FooterLink>
              </li>
              <li>
                <FooterLink onClick={openWeekly}>
                  {t("nav.weekly")}
                </FooterLink>
              </li>
              <li>
                <FooterLink onClick={openAbout}>
                  {t("footer.about")}
                </FooterLink>
              </li>
              <li>
                <FooterLink onClick={openPrivacy}>
                  {t("footer.privacy")}
                </FooterLink>
              </li>
              <li>
                <FooterLink onClick={openTerms}>
                  {t("footer.terms")}
                </FooterLink>
              </li>
            </ul>
          </nav>

          {/* Important group */}
          <nav aria-label={locale === "bn" ? "গুরুত্বপূর্ণ" : "Important"}>
            <h3 className="font-body-bn mb-3 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary-foreground)]/70">
              {locale === "bn" ? "গুরুত্বপূর্ণ" : "Important"}
            </h3>
            <ul className="space-y-2 font-body-bn text-sm">
              <li>
                <FooterLink onClick={openGuidelines}>
                  {t("footer.guidelines")}
                </FooterLink>
              </li>
              <li>
                <FooterLink onClick={openModerationPolicy}>
                  {t("footer.moderation")}
                </FooterLink>
              </li>
            </ul>
            <p className="font-body-bn mt-4 text-xs leading-relaxed text-[var(--brand-primary-foreground)]/70">
              {t("footer.disclaimer")}
            </p>
          </nav>
        </div>

        {/* Bottom bar — copyright only */}
        <div className="mt-8 border-t-2 border-[var(--brand-primary-foreground)]/20 pt-4">
          <p className="font-body-bn text-center text-xs text-[var(--brand-primary-foreground)]/60 sm:text-left">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="font-body-bn text-left text-[var(--brand-primary-foreground)]/85 transition-colors hover:text-[var(--brand-primary-foreground)] hover:underline focus-visible:text-[var(--brand-primary-foreground)] focus-visible:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-primary)] rounded"
    >
      {children}
    </button>
  );
}
