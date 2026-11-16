import { COPY, COPY_KEYS, type CopyKey } from "./copy.ts";

export type StringKey = CopyKey;
export type Strings = Record<StringKey, string>;

/** All strings for a locale come from the copy JSON (copy v3). Unknown locales fall back to en. */
export function getStrings(locale: string): Strings {
  const copy = COPY[locale] ?? COPY.en;
  const out = {} as Strings;
  for (const k of COPY_KEYS) out[k] = copy[k];
  return out;
}

export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export { COPY_KEYS, type CopyKey };
