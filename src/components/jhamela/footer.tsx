"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { BRAND } from "@/lib/i18n";
import { ExternalLink, Heart } from "lucide-react";

export function Footer() {
  const { t, locale } = useLocale();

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
                <Link href="/map" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("nav.map")}
                </Link>
              </li>
              <li>
                <Link href="/weekly-report" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("nav.weekly")}
                </Link>
              </li>
              <li>
                <Link href="/reports" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {locale === "bn" ? "সকল রিপোর্ট" : "All Reports"}
                </Link>
              </li>
              <li>
                <Link href="/services" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {locale === "bn" ? "সেবা তালিকা" : "Services Directory"}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {locale === "bn" ? "ক্যাটাগরি" : "Categories"}
                </Link>
              </li>
              <li>
                <Link href="/locations" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {locale === "bn" ? "এলাকা ও জেলা" : "Locations"}
                </Link>
              </li>
              <li>
                <Link href="/about" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("footer.about")}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Important / Legal group */}
          <nav aria-label={locale === "bn" ? "গুরুত্বপূর্ণ" : "Important"}>
            <h3 className="font-body-bn mb-3 text-xs font-bold uppercase tracking-wider text-[var(--brand-primary-foreground)]/70">
              {locale === "bn" ? "গুরুত্বপূর্ণ ও নীতি" : "Important & Policies"}
            </h3>
            <ul className="space-y-2 font-body-bn text-sm">
              <li>
                <Link href="/privacy" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link href="/guidelines" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("footer.guidelines")}
                </Link>
              </li>
              <li>
                <Link href="/moderation-policy" className="font-body-bn text-[var(--brand-primary-foreground)]/85 hover:underline">
                  {t("footer.moderation")}
                </Link>
              </li>
            </ul>
            <p className="font-body-bn mt-4 text-xs leading-relaxed text-[var(--brand-primary-foreground)]/70">
              {t("footer.disclaimer")}
            </p>
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 border-t-2 border-[var(--brand-primary-foreground)]/20 pt-4">
          <p className="font-body-bn text-center text-xs text-[var(--brand-primary-foreground)]/60 sm:text-left">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}
