"use client";

import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";
import type { LegalDoc } from "@/lib/legal-content";
import { ArrowLeft } from "lucide-react";

export function LegalView({ doc }: { doc: LegalDoc }) {
  const { t, locale } = useLocale();
  const { goHome, openPrivacy, openTerms, openGuidelines, openModerationPolicy } = useApp();

  const title = locale === "bn"
    ? t(`legal.${doc.key === "moderation" ? "moderation" : doc.key}.title`)
    : t(`legal.${doc.key === "moderation" ? "moderation" : doc.key}.title`);
  const intro = locale === "bn" ? doc.introBn : doc.introEn;

  const siblingLinks: { key: LegalDoc["key"]; label: string; open: () => void }[] = [
    { key: "privacy", label: t("footer.privacy"), open: openPrivacy },
    { key: "terms", label: t("footer.terms"), open: openTerms },
    { key: "guidelines", label: t("footer.guidelines"), open: openGuidelines },
    { key: "moderation", label: t("footer.moderation"), open: openModerationPolicy },
  ];

  return (
    <div className="mx-auto max-w-3xl flex-1 px-4 py-6">
      <button onClick={goHome} className="brutal-btn mb-6 bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm">
        <ArrowLeft className="h-4 w-4" />
        {t("legal.back")}
      </button>

      <article className="brutal-card-sm overflow-hidden">
        {/* Header band */}
        <header className="border-b-[3px] border-brutal bg-[var(--brand-primary)] p-5 text-[var(--brand-primary-foreground)] sm:p-6">
          <div className="font-latin text-xs uppercase tracking-[0.2em] text-[var(--brand-primary-foreground)]/60">
            {BRAND.nameEn} · {locale === "bn" ? "বাংলাদেশ" : "Bangladesh"}
          </div>
          <h1 className="font-display-bn mt-1 text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="font-body-bn mt-2 text-sm text-[var(--brand-primary-foreground)]/85">{intro}</p>
        </header>

        {/* Table of contents */}
        <nav className="border-b-2 border-[var(--border-strong)]/20 bg-[var(--bg-muted-surface)] p-4" aria-label={t("legal.toc")}>
          <div className="font-body-bn mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--fg-muted)]">
            {t("legal.toc")}
          </div>
          <ol className="grid gap-1 sm:grid-cols-2">
            {doc.sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="font-body-bn flex items-baseline gap-2 text-sm text-[var(--fg-primary)] hover:text-[var(--brand-accent)] hover:underline"
                >
                  <span className="font-latin text-xs text-[var(--fg-muted)]">{locale === "bn" ? toBn(i + 1) : i + 1}.</span>
                  {locale === "bn" ? s.titleBn : s.titleEn}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Sections */}
        <div className="p-5 sm:p-6">
          {doc.sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24 border-b border-[var(--border-strong)]/15 py-5 last:border-0 last:pb-0">
              <h2 className="font-display-bn mb-2 flex items-baseline gap-3 text-xl font-bold sm:text-2xl">
                <span className="font-latin shrink-0 border-2 border-[var(--brand-accent)] bg-[var(--brand-accent)]/10 px-2 py-0.5 text-sm font-bold text-[var(--brand-accent)]">
                  {locale === "bn" ? toBn(i + 1) : i + 1}
                </span>
                <span>{locale === "bn" ? s.titleBn : s.titleEn}</span>
              </h2>
              <div className="space-y-2 pl-1">
                {(locale === "bn" ? s.bodyBn : s.bodyEn).map((p, j) => (
                  <p key={j} className="font-body-bn text-sm leading-relaxed text-[var(--fg-primary)] sm:text-[15px]">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>

      {/* Sibling links */}
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Legal navigation">
        {siblingLinks.filter((l) => l.key !== doc.key).map((l) => (
          <button
            key={l.key}
            onClick={l.open}
            className="brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] font-body-bn text-xs hover:bg-[var(--bg-muted-surface)]"
          >
            {l.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

// Bengali numerals helper (kept local to avoid extra import surface)
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
function toBn(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}
