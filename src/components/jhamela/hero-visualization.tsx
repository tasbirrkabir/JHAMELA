"use client";

// JHAMELA — HeroVisualization
// The full hero card: deep-green neo-brutalist panel containing the live BangladeshExperienceViz.
// Wraps the data provider + viz + status badge + live counter.
// This is a DATA VISUALIZATION, NOT the official logo (which remains jhamela-mark.svg).

import * as React from "react";
import { useLocale } from "@/components/locale-provider";
import { useHeroData, usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";
import { BangladeshExperienceViz } from "@/components/jhamela/bangladesh-experience-viz";

export function HeroVisualization() {
  const { locale } = useLocale();
  const { data, status, delta } = useHeroData();
  const reduced = usePrefersReducedMotion();

  return (
    <div className="brutal-card relative overflow-hidden bg-[var(--brand-primary)] p-4 sm:p-6">
      {/* Diagonal stripe accent top */}
      <div className="brutal-stripes absolute left-0 right-0 top-0 h-1.5 opacity-80" aria-hidden="true" />

      {/* Title line */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-display-bn text-sm font-bold text-[var(--brand-primary-foreground)] sm:text-base">
          {locale === "bn" ? "অসংখ্য অভিজ্ঞতা থেকে তৈরি বাংলাদেশ" : "Bangladesh from countless experiences"}
        </h2>
        {reduced && (
          <span className="font-body-bn text-[9px] uppercase tracking-wider text-[var(--brand-primary-foreground)]/40">
            {locale === "bn" ? "স্থির" : "static"}
          </span>
        )}
      </div>

      {/* The visualization */}
      <BangladeshExperienceViz data={data} status={status} delta={delta} />

      {/* Footer caption */}
      <p className="font-body-bn mt-2 border-t-2 border-[var(--brand-primary-foreground)]/15 pt-2 text-center text-[10px] text-[var(--brand-primary-foreground)]/55">
        {locale === "bn"
          ? "প্রতিটি লাল আকৃতি একটি বেনামি অভিজ্ঞতা। তথ্য বাড়ার সঙ্গে সঙ্গে ছবিটিও বদলায়।"
          : "Each red figure is an anonymous experience. The picture grows as data grows."}
      </p>
    </div>
  );
}
