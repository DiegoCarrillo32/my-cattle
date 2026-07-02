// Pure translation helpers — safe to import from server components.

import es from "@/messages/es.json";
import en from "@/messages/en.json";

export type Locale = "es" | "en";

const CATALOGS: Record<Locale, Record<string, unknown>> = { es, en };

export const DEFAULT_LOCALE: Locale =
  (process.env.NEXT_PUBLIC_LOCALE as Locale) || "es";

type Params = Record<string, string | number>;

function lookup(catalog: Record<string, unknown>, key: string): string | null {
  let node: unknown = catalog;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return null;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : null;
}

function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, name) =>
    params[name] !== undefined ? String(params[name]) : m,
  );
}

export function translate(locale: Locale, key: string, params?: Params): string {
  const raw = lookup(CATALOGS[locale], key) ?? lookup(CATALOGS.en, key) ?? key;
  return interpolate(raw, params);
}
