"use client";

import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";

export function Footer() {
  const { t, locale } = useLocale();
  const { openAbout } = useApp();

  return (
    <footer className="mt-auto border-t-[3px] border-brutal bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-6 md:grid-cols-3">
          {/* Brand block */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              
              <img src="/brand/jhamela-mark.svg" alt="" className="h-8 w-8" />
              <span className="font-display-bn text-2xl">
                {BRAND.nameBn}
              </span>
            </div>
            <p className="font-body-bn text-sm text-[var(--brand-primary-foreground)]/80">
              {t("footer.tagline")}
            </p>
            <p className="font-latin text-xs uppercase tracking-wider text-[var(--brand-primary-foreground)]/60">
              JHAMELA · Bangladesh
            </p>
          </div>

          {/* Links */}
          <div className="space-y-2">
            <h3 className="font-body-bn text-sm font-bold uppercase tracking-wider text-[var(--brand-primary-foreground)]/70">
              {locale === "bn" ? "ঝামেলা" : "JHAMELA"}
            </h3>
            <ul className="space-y-1 font-body-bn text-sm">
              <li>
                <button onClick={openAbout} className="text-left text-[var(--brand-primary-foreground)]/80 hover:text-[var(--brand-primary-foreground)] hover:underline">
                  {t("footer.about")}
                </button>
              </li>
              <li>
                <button className="text-left text-[var(--brand-primary-foreground)]/80 hover:text-[var(--brand-primary-foreground)] hover:underline">
                  {t("footer.privacy")}
                </button>
              </li>
              <li>
                <button className="text-left text-[var(--brand-primary-foreground)]/80 hover:text-[var(--brand-primary-foreground)] hover:underline">
                  {t("footer.terms")}
                </button>
              </li>
              <li>
                <button className="text-left text-[var(--brand-primary-foreground)]/80 hover:text-[var(--brand-primary-foreground)] hover:underline">
                  {t("footer.guidelines")}
                </button>
              </li>
              <li>
                <button className="text-left text-[var(--brand-primary-foreground)]/80 hover:text-[var(--brand-primary-foreground)] hover:underline">
                  {t("footer.moderation")}
                </button>
              </li>
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="space-y-2">
            <h3 className="font-body-bn text-sm font-bold uppercase tracking-wider text-[var(--brand-primary-foreground)]/70">
              {locale === "bn" ? "গুরুত্বপূর্ণ" : "Important"}
            </h3>
            <p className="font-body-bn text-xs leading-relaxed text-[var(--brand-primary-foreground)]/75">
              {t("footer.disclaimer")}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t-2 border-[var(--brand-primary-foreground)]/20 pt-4">
          <p className="font-body-bn text-center text-xs text-[var(--brand-primary-foreground)]/60">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}
