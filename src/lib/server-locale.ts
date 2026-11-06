import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get(LOCALE_COOKIE)?.value;
    if (val === "en" || val === "bn") {
      return val;
    }
  } catch {
    // Return default if outside request context
  }
  return DEFAULT_LOCALE;
}
