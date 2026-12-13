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
// the ids. It sits at the repository root, outside the tsconfig "include" list (which
// covers src/, tests/, scripts/*.ts, vite.config.ts and i18n-copy/*.json), so this
// module imports it as Vite's raw text (?raw) instead of as a JSON module. The text
// arrives as a plain string — typed by vite/client's "*?raw" declaration, and still an
// ordinary binding even where that declaration is absent — so tsc --noEmit never
// depends on how (or whether) TypeScript infers the JSON module itself: the build
// failure reported on this import is gone for every TypeScript setup, not just for the
// resolution case the earlier @ts-ignore + single-cast fix covered. The text is parsed
// once below into the explicit SiteSettingsJson shape, so the runtime values stay
// exactly the settings file's.
// @ts-ignore -- JSON import outside the tsconfig include list; see the note above.
import siteConfigRawText from "../../lib/site-config.json?raw";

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

/** The one shape this module reads out of lib/site-config.json (see the import note). */
type SiteSettingsJson = { analyticsTags?: AnalyticsTags };

/**
 * Parse the settings file's text once. lib/site-config.json is committed and valid, so
 * this always yields its analyticsTags; a missing or malformed file degrades to empty
 * settings (measurement simply stays off) instead of breaking every page that imports
 * this module, and values that are not the expected shape are never trusted as-is.
 */
function readSiteSettings(): SiteSettingsJson {
  const text = typeof siteConfigRawText === "string" ? siteConfigRawText : "";
  if (!text) return {};
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as SiteSettingsJson;
    }
  } catch {
    // fall through to the empty settings below
  }
  return {};
}

const siteSettings = readSiteSettings();

/** The owner's analytics tags, read from the site's own settings (lib/site-config.json). */
export const analyticsTags: AnalyticsTags = siteSettings.analyticsTags ?? {};

/** The site config shape other modules read (analyticsTags is its only member). */
export const siteConfig: SiteConfig = { analyticsTags };

/**
 * True when the site's own settings configure measurement at all: a mode other than
 * "none" and at least one tag present in lib/site-config.json. When this is false the
 * loader starts nothing and track() reports nothing — measurement is a no-op.
 */
export const measurementConfigured: boolean =
  measurementMode !== "none" && Object.values(analyticsTags).some((tag) => Boolean(tag));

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
