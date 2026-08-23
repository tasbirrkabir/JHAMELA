"use client";

import { useLocale } from "@/components/locale-provider";
import { useApp } from "@/lib/app-store";
import { BRAND } from "@/lib/i18n";
import { ShieldCheck, Users, TrendingUp, Eye, FileText, AlertTriangle } from "lucide-react";

export function AboutView() {
  const { t, locale } = useLocale();
  const { startReport, goHome } = useApp();

  const principles = [
    { icon: <ShieldCheck className="h-6 w-6" />, text: t("about.principle1") },
    { icon: <Users className="h-6 w-6" />, text: t("about.principle2") },
    { icon: <Eye className="h-6 w-6" />, text: t("about.principle3") },
    { icon: <FileText className="h-6 w-6" />, text: t("about.principle4") },
  ];

  return (
    <div className="mx-auto max-w-4xl flex-1 px-4 py-8">
      <button onClick={goHome} className="brutal-btn bg-[var(--bg-surface)] px-3 py-2 font-body-bn text-sm mb-6">
        ← {t("service.back")}
      </button>

      {/* Hero */}
      <section className="brutal-card overflow-hidden">
        <div className="brutal-stripes h-3 w-full" aria-hidden="true" />
        <div className="bg-[var(--brand-primary)] p-6 text-[var(--brand-primary-foreground)] sm:p-8">
          <div className="font-display-bn text-3xl font-bold sm:text-4xl">{BRAND.nameBn}</div>
          <div className="font-latin text-sm uppercase tracking-[0.2em] text-[var(--brand-primary-foreground)]/70">
            {BRAND.nameEn} · Bangladesh
          </div>
          <p className="font-display-bn mt-4 text-xl font-bold sm:text-2xl">{t("brand.tagline")}</p>
          <p className="font-body-bn mt-2 text-sm text-[var(--brand-primary-foreground)]/80">
            {t("brand.subtagline")}
          </p>
        </div>
      </section>

      {/* What is JHAMELA */}
      <section className="mt-6 brutal-card-sm p-6">
        <h1 className="font-display-bn text-3xl font-bold">{t("about.title")}</h1>
        <p className="font-body-bn mt-3 text-base text-[var(--fg-primary)]">{t("about.body1")}</p>
        <p className="font-body-bn mt-2 text-base text-[var(--fg-muted)]">{t("about.body2")}</p>
        <p className="font-body-bn mt-4 text-sm text-[var(--fg-muted)]">{t("brand.description")}</p>
      </section>

      {/* Principles */}
      <section className="mt-6">
        <h2 className="font-display-bn mb-3 text-2xl font-bold">
          {locale === "bn" ? "মূলনীতি" : "Core principles"}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {principles.map((p, i) => (
            <div key={i} className="brutal-card-sm flex items-start gap-3 p-4">
              <div className="shrink-0 border-2 border-[var(--brand-primary)] bg-[var(--brand-primary)] p-2 text-[var(--brand-primary-foreground)]">
                {p.icon}
              </div>
              <p className="font-body-bn text-sm font-semibold">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Awareness line */}
      <section className="mt-6 brutal-card-sm bg-[var(--brand-accent)]/10 p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[var(--brand-accent)]" />
          <div>
            <p className="font-display-bn text-xl font-bold">{t("brand.awareness")}</p>
            <p className="font-body-bn mt-1 text-sm text-[var(--fg-muted)]">
              {locale === "bn"
                ? "সম্প্রদায়ের অভিজ্ঞতা দৃশ্যমান করে তোলার লক্ষ্যে ঝামেলা তৈরি।"
                : "JHAMELA exists to make community experience visible."}
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mt-8 text-center">
        <button
          onClick={() => startReport(null)}
          className="brutal-btn bg-[var(--brand-accent)] px-6 py-3 font-body-bn text-base font-bold text-white"
        >
          {t("cta.report")}
        </button>
      </section>
    </div>
  );
}
