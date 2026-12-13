/**
 * The site's own analytics settings — the single place this repository keeps the ids of
 * the measurement tags it loads, plus the measurement mode. The ids are the ones
 * Shipsite supplied, stored once in the site's own settings file lib/site-config.json:
 * this module reads that file at its existing path and derives every consumer-facing
 * shape from it, so a later id change needs no code change. Consumers:
 *
 * - analyticsTags — the owner's tags keyed by vendor, exactly as lib/site-config.json
 *   lists them; src/lib/analyticsLoader.ts loads each one on production builds only,
 *   and src/lib/render.ts reads the Clarity id for its official manual snippet;
 * - analyticsSettings.analyticsTags — the derived "<kind>:<id>" list src/lib/track.ts
 *   reads to report every recorded event to each kind listed there (Clarity is the kind
 *   it reports to). tests/clarity.test.ts asserts the Clarity id stays identical to
 *   CLARITY_PROJECT_ID in src/lib/config.ts, so the two can never drift apart silently;
 * - measurementMode — what the client may keep in the browser and send. This site
 *   measures "aggregate": every event is an anonymous count, no sid is sent, and
 *   nothing is kept in the browser (no cookie, no sessionStorage, no localStorage).
 *   "session" waits for the site's consent control (none exists yet); "none" sends no
 *   analytics at all;
 * - measurementConfigured — whether the settings configure measurement at all: the mode
 *   is not "none" and at least one tag is present in lib/site-config.json. When this is
 *   false, src/lib/analyticsLoader.ts starts nothing and src/lib/track.ts reports
 *   nothing — measurement is a no-op.
 */
// lib/site-config.json is imported as plain data (tsconfig.json sets resolveJsonModule
// and moduleResolution "bundler" resolves it) and is read through `unknown`, narrowed
// field by field in readAnalyticsTags below, never annotated against a hand-written
// interface. That keeps the type check independent of the JSON module's inferred type,
// so drift between the settings file's shape and this module's exported shapes cannot
// fail `tsc --noEmit`; a settings file whose analyticsTags is missing or malformed
// yields an empty tag set and measurementConfigured turns measurement off. No
// @ts-ignore or @ts-expect-error belongs on the import: it resolves cleanly, and an
// unused directive is itself a compile error (TS2578).
import siteConfigJson from "../../lib/site-config.json";

/** Plausible script location and the site domain it measures (when the owner adds it). */
export interface PlausibleTag {
  readonly src: string;
  readonly domain: string;
}

/** The owner's measurement tags. Each tag loads only when its key is present. */
export interface AnalyticsTags {
  readonly ga4?: string;
  readonly clarity?: string;
  readonly cloudflare?: string;
  readonly gtm?: string;
  readonly plausible?: PlausibleTag;
}

/** The site config shape other modules read (analyticsTags is its only member). */
export interface SiteConfig {
  readonly analyticsTags: AnalyticsTags;
}

/** The measurement modes the plan defines: "none" | "aggregate" | "session". */
export type MeasurementMode = "none" | "aggregate" | "session";

/**
 * This site's measurement mode. "aggregate" is the plan's default and the only mode
 * this site can run today (there is no consent control to gate a "session" mode), so
 * every event is an anonymous count: the endpoint receives an empty sid and the browser
 * keeps nothing.
 */
export const measurementMode: MeasurementMode = "aggregate";

/** True only for plain JSON objects; arrays and null do not count as records here. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * analyticsTags read out of the settings value, field by field: a tag stays only when
 * it is a string, and the Plausible entry only when both of its fields are strings. A
 * missing or malformed analyticsTags yields an empty tag set instead of failing the
 * build or the page.
 */
function readAnalyticsTags(settings: unknown): AnalyticsTags {
  if (!isRecord(settings)) return {};
  const raw = settings.analyticsTags;
  if (!isRecord(raw)) return {};
  const tags: AnalyticsTags = {};
  if (typeof raw.ga4 === "string") tags.ga4 = raw.ga4;
  if (typeof raw.clarity === "string") tags.clarity = raw.clarity;
  if (typeof raw.cloudflare === "string") tags.cloudflare = raw.cloudflare;
  if (typeof raw.gtm === "string") tags.gtm = raw.gtm;
  const plausible = raw.plausible;
  if (isRecord(plausible) && typeof plausible.src === "string" && typeof plausible.domain === "string") {
    tags.plausible = { src: plausible.src, domain: plausible.domain };
  }
  return tags;
}

/** The owner's analytics tags, read from the site's own settings (lib/site-config.json). */
export const analyticsTags: AnalyticsTags = readAnalyticsTags(siteConfigJson);

/** The site config shape other modules read (analyticsTags is its only member). */
export const siteConfig: SiteConfig = { analyticsTags };

/**
 * True when the site's own settings configure measurement at all: the mode is not
 * "none" and at least one tag is present. Written as plain boolean comparisons, so the
 * expression is boolean by construction and its type never depends on the tags' widths.
 */
export const measurementConfigured: boolean =
  measurementMode !== "none" &&
  (analyticsTags.ga4 !== undefined ||
    analyticsTags.clarity !== undefined ||
    analyticsTags.cloudflare !== undefined ||
    analyticsTags.gtm !== undefined ||
    analyticsTags.plausible !== undefined);

/** Shape consumed by src/lib/track.ts: "<kind>:<id>" strings. */
export interface AnalyticsSettings {
  readonly analyticsTags: readonly string[];
}

/**
 * Derived from analyticsTags so the id stays identical to the settings file: Clarity is
 * the one kind track.ts reports to, and the loader loads the tags themselves in the
 * browser.
 */
export const analyticsSettings: AnalyticsSettings = {
  analyticsTags: analyticsTags.clarity !== undefined ? [`clarity:${analyticsTags.clarity}`] : [],
};
