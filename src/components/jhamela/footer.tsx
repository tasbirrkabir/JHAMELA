"use client";

import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";

export function Footer() {
  const { t, locale } = useLocale();
  const { openAbout, openPrivacy, openTerms, openGuidelines, openModerationPolicy } = useApp();

  return (
    <footer className="mt-auto border-t-[3px] border-brutal bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]">
      <div className="mx-auto max-w-6xl px-4 py-10">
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

        {/* Bottom bar — copyright + founder signature */}
        <div className="mt-8 border-t-2 border-[var(--brand-primary-foreground)]/20 pt-4">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:items-end">
            <p className="font-body-bn text-center text-xs text-[var(--brand-primary-foreground)]/60 sm:text-left">
              {t("footer.copyright", { year: new Date().getFullYear() })}
            </p>

            {/* Founder signature — quote + attribution as one unit, right-aligned */}
            <div className="flex flex-col items-end gap-1.5 sm:max-w-[280px]">
              <p className="font-body-bn text-right text-[11px] leading-relaxed text-[var(--brand-primary-foreground)]/45">
                Transparency begins when people no longer have to keep their experiences to themselves.
              </p>
              <a
                href="https://tasbirkabir.me"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 transition-opacity hover:opacity-80"
              >
                <img
                  src="/brand/founder-avatar.png"
                  alt="Tasbir Kabir"
                  className="h-7 w-7 rounded-full border border-[var(--brand-primary-foreground)]/25 object-cover"
                />
                <span className="flex flex-col leading-tight">
                  <span className="font-body-bn text-xs font-bold text-[var(--brand-primary-foreground)]/80 group-hover:underline">
                    Tasbir Kabir
                  </span>
                  <span className="font-latin text-[9px] uppercase tracking-wider text-[var(--brand-primary-foreground)]/40">
                    Founder, JHAMELA
                  </span>
                </span>
              </a>
            </div>
          </div>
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
