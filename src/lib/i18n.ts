/**
 * i18n routing: URL prefixes, hreflang alternates (+ x-default), self canonical.
 *
 * 13 locales are reserved, following the 13-language set observed on the reference
 * site (teardown pages-language-pattern.csv: en + zh ja ko de fr it pt tr pl es ru id).
 * The final 13 still need confirmation (see README). Only `shipped` locales get pages
 * and hreflang entries in v1: en, ja, de, es (总管执行口径 2026-11-14).
 *
 * Default locale: English at the root without prefix (`/`), other locales under `/{code}/`.
 */
import { SITE } from "./config.ts";

export interface LocaleDef {
  code: string;
  /** BCP 47 tag used in <html lang> and hreflang. */
  hreflang: string;
  /** Endonym for the language switcher. */
  label: string;
  shipped: boolean;
}

export const LOCALES: readonly LocaleDef[] = [
  { code: "en", hreflang: "en", label: "English", shipped: true },
  { code: "ja", hreflang: "ja", label: "日本語", shipped: true },
  { code: "de", hreflang: "de", label: "Deutsch", shipped: true },
  { code: "es", hreflang: "es", label: "Español", shipped: true },
  { code: "zh", hreflang: "zh", label: "中文", shipped: false },
  { code: "ko", hreflang: "ko", label: "한국어", shipped: false },
  { code: "fr", hreflang: "fr", label: "Français", shipped: false },
  { code: "it", hreflang: "it", label: "Italiano", shipped: false },
  { code: "pt", hreflang: "pt", label: "Português", shipped: false },
  { code: "tr", hreflang: "tr", label: "Türkçe", shipped: false },
  { code: "pl", hreflang: "pl", label: "Polski", shipped: false },
  { code: "ru", hreflang: "ru", label: "Русский", shipped: false },
  { code: "id", hreflang: "id", label: "Bahasa Indonesia", shipped: false },
];

export const DEFAULT_LOCALE = "en";

export type PageId =
  | "home"
  | "about"
  | "privacy"
  | "terms"
  | "licenses"
  | "perfect-pitch"
  | "intervals"
  | "reverse-audio"
  | "guess-word"
  | "reverse-challenges"
  | "pitch-detector"
  | "pitch-shifter"
  | "vocal-range";

/** Locale-independent page slugs (trailing slash style). */
export const PAGE_SLUGS: Record<PageId, string> = {
  home: "",
  about: "about/",
  privacy: "privacy/",
  terms: "terms/",
  licenses: "licenses/",
  "perfect-pitch": "perfect-pitch-test/",
  intervals: "interval-ear-training/",
  "reverse-audio": "reverse-audio/",
  "guess-word": "guess-the-word/",
  "reverse-challenges": "reverse-challenges/",
  "pitch-detector": "pitch-detector/",
  "pitch-shifter": "pitch-shifter/",
  "vocal-range": "vocal-range-test/",
};

export const PAGES: PageId[] = [
  "home",
  "about",
  "privacy",
  "terms",
  "licenses",
  "perfect-pitch",
  "intervals",
  "reverse-audio",
  "guess-word",
  "reverse-challenges",
  "pitch-detector",
  "pitch-shifter",
  "vocal-range",
];

export function shippedLocales(): LocaleDef[] {
  return LOCALES.filter((l) => l.shipped);
}

/**
 * Pages that exist only in English for now (总管 default L3: legal pages English only;
 * About has no approved localized copy either). Localized pages link to the English versions.
 */
export const ENGLISH_ONLY_PAGES: PageId[] = [
  "about",
  "privacy",
  "terms",
  "licenses",
  "perfect-pitch",
  "intervals",
  "reverse-audio",
  "guess-word",
  "reverse-challenges",
  "pitch-detector",
  "pitch-shifter",
  "vocal-range",
];

/** Locales that actually have a given page. */
export function pageLocales(page: PageId): LocaleDef[] {
  return ENGLISH_ONLY_PAGES.includes(page) ? LOCALES.filter((l) => l.code === DEFAULT_LOCALE) : shippedLocales();
}

/** Where a link to `page` should point from a page in `code` (falls back to English). */
export function linkPath(code: string, page: PageId): string {
  return pageLocales(page).some((l) => l.code === code) ? localePath(code, page) : localePath(DEFAULT_LOCALE, page);
}

export function getLocale(code: string): LocaleDef | undefined {
  return LOCALES.find((l) => l.code === code);
}

/** Root-relative path, e.g. "/", "/ja/", "/de/privacy/". */
export function localePath(code: string, page: PageId = "home"): string {
  const prefix = code === DEFAULT_LOCALE ? "/" : `/${code}/`;
  return prefix + PAGE_SLUGS[page];
}

export function absoluteUrl(path: string, origin: string = SITE.origin): string {
  return origin.replace(/\/$/, "") + path;
}

export interface Alternate {
  hreflang: string;
  href: string;
}

/** hreflang alternates for a page: every locale that has the page + x-default (→ English). Reciprocal by construction. */
export function alternates(page: PageId, origin: string = SITE.origin): Alternate[] {
  const out = pageLocales(page).map((l) => ({ hreflang: l.hreflang, href: absoluteUrl(localePath(l.code, page), origin) }));
  out.push({ hreflang: "x-default", href: absoluteUrl(localePath(DEFAULT_LOCALE, page), origin) });
  return out;
}

/** Self-referencing canonical. */
export function canonical(code: string, page: PageId, origin: string = SITE.origin): string {
  return absoluteUrl(localePath(code, page), origin);
}

/** Parse a request path into locale + page. Returns null for unknown paths. */
export function parsePath(pathname: string): { locale: string; page: PageId } | null {
  let p = pathname.split("?")[0].split("#")[0];
  if (!p.endsWith("/")) p += "/";
  const segs = p.split("/").filter(Boolean);
  let locale = DEFAULT_LOCALE;
  if (segs.length && getLocale(segs[0]) && segs[0] !== DEFAULT_LOCALE) {
    locale = segs.shift() as string;
    if (!getLocale(locale)?.shipped) return null;
  }
  const rest = segs.length ? segs.join("/") + "/" : "";
  const page = (Object.keys(PAGE_SLUGS) as PageId[]).find((k) => PAGE_SLUGS[k] === rest);
  if (!page || !pageLocales(page).some((l) => l.code === locale)) return null;
  return { locale, page };
}

/**
 * PRD §2.3: `/voice-tuner/` is not built; if requested it 301s to the home page of
 * the same locale. Also `/en/…` 301s to the unprefixed English URL.
 */
export function redirectFor(pathname: string): string | null {
  const m = pathname.match(/^\/(?:([a-z]{2})\/)?voice-tuner\/?$/);
  if (m) {
    const code = m[1] && getLocale(m[1])?.shipped ? m[1] : DEFAULT_LOCALE;
    return localePath(code, "home");
  }
  const en = pathname.match(/^\/en(\/.*)?$/);
  if (en) {
    const rest = en[1] ?? "/";
    return rest === "" ? "/" : rest;
  }
  return null;
}

/** Output file for a page, relative to the site root, e.g. "ja/privacy/index.html". */
export function outputFile(code: string, page: PageId): string {
  return localePath(code, page).replace(/^\//, "") + "index.html";
}
