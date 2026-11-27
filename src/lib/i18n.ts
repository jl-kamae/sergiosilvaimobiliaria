/** Idioma do site público: PT (defeito) / EN com deteção e persistência. */

export type Locale = "pt" | "en";

export const LOCALES: Locale[] = ["pt", "en"];
export const DEFAULT_LOCALE: Locale = "pt";
export const LOCALE_STORAGE_KEY = "ssi_locale";

export function isLocale(value: unknown): value is Locale {
  return value === "pt" || value === "en";
}

/** Preferência do browser → locale suportado. */
export function detectBrowserLocale(language = typeof navigator !== "undefined" ? navigator.language : "pt"): Locale {
  const code = language.trim().toLowerCase();
  if (code.startsWith("en")) return "en";
  return "pt";
}

export function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function persistLocale(locale: Locale) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    document.documentElement.lang = locale === "en" ? "en" : "pt-PT";
    document.cookie = `${LOCALE_STORAGE_KEY}=${locale};path=/;max-age=31536000;samesite=lax`;
  } catch {
    /* ignore */
  }
}

export function resolveInitialLocale(): Locale {
  return readStoredLocale() ?? detectBrowserLocale();
}

export function htmlLang(locale: Locale) {
  return locale === "en" ? "en" : "pt-PT";
}
