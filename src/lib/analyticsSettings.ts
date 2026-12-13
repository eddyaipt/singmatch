/**
 * The site's own analytics settings — the single place this repository keeps the ids of
 * the measurement tags it loads, plus the measurement mode. The ids are the ones
 * Shipsite supplied, stored once in the site's own settings file lib/site-config.json
 * (already in the repository; Shipsite manages no lib/site-config.json here and none is
 * introduced elsewhere): this module reads that file at its existing path and derives
 * every consumer-facing shape from it, so a later id change needs no code change. The
 * Clarity project id also stays in src/lib/config.ts as CLARITY_PROJECT_ID — still the
 * id render.ts's official manual snippet loads — and tests/clarity.test.ts asserts the
 * tag derived here stays identical to it, so the two can never drift apart silently.
 * Consumers:
 *
 * - analyticsTags — the owner's tags keyed by vendor, exactly as lib/site-config.json
 *   lists them; src/lib/analyticsLoader.ts loads each one on production builds only;
 * - analyticsSettings.analyticsTags — the derived "<kind>:<id>" list src/lib/track.ts
 *   reads to report every recorded event to each kind listed there (Clarity is the kind
 *   it reports to). tests/clarity.test.ts asserts the Clarity id stays identical to
 *   CLARITY_PROJECT_ID in src/lib/config.ts;
 * - measurementMode — what the client may keep in the browser and send. This site
 *   measures "aggregate": every event is an anonymous count, no sid is sent, and
 *   nothing is kept in the browser (no cookie, no sessionStorage, no localStorage).
 *   "session" waits for the site's consent control (none exists yet); "none" sends no
 *   analytics at all;
 * - measurementConfigured — whether the settings configure measurement at all: a mode
 *   other than "none" and at least one tag present in lib/site-config.json. Events
 *   that are not configured are never sent: src/lib/analyticsLoader.ts starts the
 *   site_events helper only when this is true, and src/lib/track.ts reports nothing
 *   when it is false.
 */
// lib/site-config.json is the site's own settings file and stays the single source of
// the ids. The import below is an ordinary resolveJsonModule import (tsconfig.json sets
// resolveJsonModule; moduleResolution "bundler" resolves it), exactly like
// src/strings/copy.ts's imports of i18n-copy/*.json. The settings file sits at the
// repository root, outside the tsconfig "include" list — that does not affect
// resolution: an imported file joins the program through the import graph and tsc
// resolves and types it like any other file. No @ts-ignore or @ts-expect-error belongs
// on this line: the import resolves cleanly, so such a directive is unused and
// `tsc --noEmit` reports the unused directive itself as an error (TS2578, "Unused
// '@ts-ignore' directive.") — that was the single error line this file's last build
// printed, and dropping the directive is the whole fix. Every bundler resolves and
// inlines the JSON the same way: the browser bundle, vite-node page generation,
// vitest, and vite's own config bundling (vite.config.ts pulls this module in through
// render.ts and analyticsLoader.ts; that config bundler, rolldown in vite 8.3.8, has
// no handler for Vite's ?raw suffix and failed the build on the earlier
// "../../lib/site-config.json?raw" import, so that form stays gone).
//
// The imported file is consumed strictly as data: it is read through `unknown` and
// narrowed field by field in readAnalyticsTags below, never annotated against a
// hand-written interface. That keeps the build independent of the JSON module's
// inferred type, so drift between the settings file's shape and this module's exported
// shapes cannot fail `tsc --noEmit`. A settings file whose analyticsTags is missing or
// malformed yields an empty tag set and measurementConfigured turns measurement off —
// the same fallback earlier versions of this module had.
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

export interface SiteConfig {
  readonly analyticsTags: AnalyticsTags;
}

/** The measurement modes the plan defines: "none" | "aggregate" | "session". */
export type MeasurementMode = "none" | "aggregate" | "session";

/**
 * The site's measurement mode. "aggregate" is the plan's default and the only mode this
 * site can run today (there is no consent control to gate a "session" mode), so every
 * event is an anonymous count: the endpoint receives an empty sid and the browser keeps
 * nothing. (config.ts's SITE.analytics = "none" is the old D11 placeholder for this
 * decision and is superseded by this setting.)
 */
export const measurementMode: MeasurementMode = "aggregate";

/** True only for plain JSON objects; arrays and null do not count as records here. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * analyticsTags read out of the settings value, field by field: a tag stays only when
 * it is a string, and the Plausible entry only when both of its fields are strings. A
 * missing or malformed analyticsTags yields an empty tag set, so measurement reports
 * nothing (measurementConfigured below) instead of failing the build or the page.
 */
function readAnalyticsTags(settings: unknown): AnalyticsTags {
  if (!isRecord(settings)) return {};
  const raw = settings.analyticsTags;
  if (!isRecord(raw)) return {};
  const tags: {
    ga4?: string;
    clarity?: string;
    cloudflare?: string;
    gtm?: string;
    plausible?: PlausibleTag;
  } = {};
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
 * True when the site's own settings configure measurement at all: a mode other than
 * "none" and at least one tag present in lib/site-config.json. When this is false the
 * loader starts nothing and track() reports nothing — measurement is a no-op.
 */
export const measurementConfigured: boolean =
  measurementMode !== "none" &&
  Boolean(
    analyticsTags.ga4 ||
      analyticsTags.clarity ||
      analyticsTags.cloudflare ||
      analyticsTags.gtm ||
      analyticsTags.plausible,
  );

/** Shape consumed by src/lib/track.ts: "<kind>:<id>" strings. */
export interface AnalyticsSettings {
  readonly analyticsTags: readonly string[];
}

/**
 * Derived from analyticsTags so the ids stay identical to the settings file: Clarity is
 * the one kind track.ts reports to, and the loader loads the tags themselves in the
 * browser.
 */
export const analyticsSettings: AnalyticsSettings = {
  analyticsTags: analyticsTags.clarity ? [`clarity:${analyticsTags.clarity}`] : [],
};
