"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import { dictionaries, type Locale, type TranslationKey } from "@/lib/i18n";

const FIXED_LOCALE: Locale = "en";

interface LocaleContextValue {
  locale: Locale;
  t: (key: TranslationKey) => string;
  dir: "rtl" | "ltr";
  ready: boolean;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }, []);

  const value = useMemo<LocaleContextValue>(() => {
    const dict = dictionaries[FIXED_LOCALE];
    return {
      locale: FIXED_LOCALE,
      t: (key) => dict[key],
      dir: "ltr",
      ready: true,
    };
  }, []);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}
