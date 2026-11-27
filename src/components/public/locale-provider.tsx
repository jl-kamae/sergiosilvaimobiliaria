import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  htmlLang,
  persistLocale,
  resolveInitialLocale,
  type Locale,
} from "@/lib/i18n";
import { translate, type MessageKey } from "@/lib/i18n-messages";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey) => string;
  ready: boolean;
};

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => undefined,
  t: (key) => translate(DEFAULT_LOCALE, key),
  ready: false,
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initial = resolveInitialLocale();
    setLocaleState(initial);
    persistLocale(initial);
    setReady(true);
  }, []);

  function setLocale(next: Locale) {
    setLocaleState(next);
    persistLocale(next);
  }

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = htmlLang(locale);
  }, [locale, ready]);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        t: (key) => translate(locale, key),
        ready,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
