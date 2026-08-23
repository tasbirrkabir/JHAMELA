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

          {/* Important group + founder signature */}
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

            {/* Founder signature — interactive, inside right column */}
            <div className="mt-5 border-t border-[var(--brand-primary-foreground)]/15 pt-4">
              {/* Quote with subtle oversized quotation marks */}
              <div className="relative">
                <span
                  className="font-display-bn pointer-events-none absolute -left-1 -top-3 text-5xl leading-none select-none text-[var(--brand-primary-foreground)]/8"
                  aria-hidden="true"
                >
                  &ldquo;
                </span>
                <p className="font-body-bn pl-5 pr-1 text-xs leading-relaxed text-[var(--brand-primary-foreground)]/50">
                  Transparency begins when people no longer have to keep their experiences to themselves.
                </p>
              </div>

              {/* Attribution — pill-style interactive link */}
              <a
                href="https://tasbirkabir.me"
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-3 inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-all duration-300 ease-out hover:bg-[var(--brand-primary-foreground)]/10 focus-visible:bg-[var(--brand-primary-foreground)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                aria-label="Tasbir Kabir, Founder of JHAMELA — visit tasbirkabir.me"
              >
                <img
                  src="/brand/founder-avatar.png"
                  alt="Tasbir Kabir"
                  className="h-7 w-7 rounded-full border border-[var(--brand-primary-foreground)]/25 object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105"
                />
                <span className="flex flex-col leading-tight">
                  <span className="font-body-bn text-xs font-bold text-[var(--brand-primary-foreground)]/75 transition-colors group-hover:text-[var(--brand-primary-foreground)] group-hover:underline group-focus-visible:text-[var(--brand-primary-foreground)] group-focus-visible:underline">
                    Tasbir Kabir
                  </span>
                  <span className="font-latin text-[9px] uppercase tracking-wider text-[var(--brand-primary-foreground)]/35 transition-colors group-hover:text-[var(--brand-primary-foreground)]/55 group-focus-visible:text-[var(--brand-primary-foreground)]/55">
                    Founder, JHAMELA
                  </span>
                </span>
              </a>
            </div>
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
