"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_LOCALE, type Locale, translate } from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

const STORAGE_KEY = "jh_locale";

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1") + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, days: number = 365) {
  if (typeof document === "undefined") return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [locale, setLocaleState] = React.useState<Locale>(DEFAULT_LOCALE);

  // Hydrate from cookie on mount
  React.useEffect(() => {
    const stored = readCookie(STORAGE_KEY) as Locale | null;
    if (stored === "bn" || stored === "en") {
      setLocaleState(stored);
    }
  }, []);

  const setLocale = React.useCallback((l: Locale) => {
    setLocaleState(l);
    writeCookie(STORAGE_KEY, l);
    if (typeof document !== "undefined") {
      document.documentElement.lang = l === "bn" ? "bn" : "en";
    }
    router.refresh();
  }, [router]);

  const toggleLocale = React.useCallback(() => {
    setLocaleState((prev) => {
      const next = prev === "bn" ? "en" : "bn";
      writeCookie(STORAGE_KEY, next);
      if (typeof document !== "undefined") {
        document.documentElement.lang = next === "bn" ? "bn" : "en";
      }
      return next;
    });
    router.refresh();
  }, [router]);

  const t = React.useCallback(
    (key: string, params?: Record<string, string | number>) => translate(locale, key, params),
    [locale]
  );

  // Sync <html lang> on mount
  React.useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "bn" ? "bn" : "en";
    }
  }, [locale]);

  const value = React.useMemo(
    () => ({ locale, setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}
