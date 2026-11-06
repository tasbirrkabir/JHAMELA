"use client";

// JHAMELA - MissionStatement
// A compact editorial mission statement placed between the hero and trending sections.
// Quote + founder attribution as one visual unit.

import * as React from "react";
import { usePrefersReducedMotion } from "@/components/jhamela/hero-data-provider";

export function MissionStatement() {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  // Entrance animation on viewport entry (once)
  React.useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <section
      ref={ref}
      className="mx-auto max-w-3xl px-4 py-10 sm:py-14"
    >
      <div
        className="relative"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(8px)",
          transition: reduced ? "none" : "opacity 350ms ease-out, transform 350ms ease-out",
        }}
      >
        {/* Subtle oversized quotation marks - decorative */}
        <span
          className="font-display-bn pointer-events-none absolute -left-2 -top-6 text-7xl leading-none select-none text-[var(--brand-primary)]/[0.06] sm:-left-4 sm:text-8xl"
          aria-hidden="true"
        >
          &ldquo;
        </span>

        {/* The quote */}
        <p className="font-display-bn relative z-10 text-center text-lg leading-relaxed text-[var(--brand-primary)] sm:text-xl">
          Transparency begins when people no longer have to keep their experiences to themselves.
        </p>

        {/* Attribution - directly beneath, one visual unit */}
        <div className="mt-4 flex justify-center">
          <a
            href="https://tasbirkabir.me"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-all duration-300 ease-out hover:bg-[var(--brand-primary)]/5 focus-visible:bg-[var(--brand-primary)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
            aria-label="Tasbir Kabir, Founder of JHAMELA"
          >
            <img
              src="/brand/founder-avatar.png"
              alt="Tasbir Kabir"
              className="h-8 w-8 rounded-full border border-[var(--border-strong)]/20 object-cover transition-transform duration-300 ease-out group-hover:scale-105 group-focus-visible:scale-105"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-body-bn text-sm font-bold text-[var(--fg-primary)] transition-colors group-hover:text-[var(--brand-primary)] group-hover:underline group-focus-visible:text-[var(--brand-primary)] group-focus-visible:underline">
                Tasbir Kabir
              </span>
              <span className="font-latin text-[10px] uppercase tracking-wider text-[var(--fg-muted)] transition-colors group-hover:text-[var(--brand-primary)]/70 group-focus-visible:text-[var(--brand-primary)]/70">
                Founder, JHAMELA
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
