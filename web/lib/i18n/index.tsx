"use client";

// Lightweight i18n layer (§2.5): English keys are canonical, `es` is the first
// locale. All user-facing strings and date/number formatting go through here.

import React, { createContext, useContext } from "react";
export { translate, DEFAULT_LOCALE, type Locale } from "./translate";
import { translate, DEFAULT_LOCALE, type Locale } from "./translate";

const INTL_LOCALE: Record<Locale, string> = { es: "es-AR", en: "en-US" };

type Params = Record<string, string | number>;

export interface I18n {
  locale: Locale;
  t: (key: string, params?: Params) => string;
  formatCurrency: (n: number) => string;
  formatDate: (isoDate: string) => string;
  formatDateLong: (isoDate: string) => string;
  formatMonthYear: (isoDate: string) => string;
}

function build(locale: Locale): I18n {
  const intl = INTL_LOCALE[locale];
  const asDate = (d: string) => new Date(d + "T00:00:00");
  return {
    locale,
    t: (key, params) => translate(locale, key, params),
    formatCurrency: (n) =>
      new Intl.NumberFormat(intl, {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
      })
        .format(n)
        .replace("ARS", "$"),
    formatDate: (d) =>
      new Intl.DateTimeFormat(intl, { day: "2-digit", month: "short", year: "numeric" }).format(asDate(d)),
    formatDateLong: (d) =>
      new Intl.DateTimeFormat(intl, { day: "2-digit", month: "long", year: "numeric" }).format(asDate(d)),
    formatMonthYear: (d) =>
      new Intl.DateTimeFormat(intl, { month: "short", year: "numeric" }).format(asDate(d)),
  };
}

const I18nContext = createContext<I18n>(build(DEFAULT_LOCALE));

export function I18nProvider({
  locale = DEFAULT_LOCALE,
  children,
}: {
  locale?: Locale;
  children: React.ReactNode;
}) {
  return <I18nContext.Provider value={build(locale)}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
