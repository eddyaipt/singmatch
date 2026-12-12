/**
 * The site's own analytics settings — the single place this repository keeps the ids of
 * the measurement tags it loads, plus the measurement mode. Shipsite manages no
 * lib/site-config.json here (and none may be created), so the supplied ids are stored
 * once in the site's own settings: the Clarity project id stays in src/lib/config.ts —
 * still the render.ts fallback — and this module derives the tags from it, so a later
 * id change needs no code beyond that one constant. Consumers:
 *
 * - analyticsTags — the owner's tags keyed by vendor; src/lib/analyticsLoader.ts and
 *   src/lib/render.ts load/render them (the loader on production builds only);
 * - analyticsSettings.analyticsTags — the derived "<kind>:<id>" list src/lib/track.ts
 *   reads to report every recorded event to each kind listed there (Clarity is the kind
 *   it reports to). tests/clarity.test.ts asserts the Clarity id stays identical to
 *   CLARITY_PROJECT_ID in src/lib/config.ts;
 * - measurementMode — what the client may keep in the browser and send. This site
 *   measures "aggregate": every event is an anonymous count, no sid is sent, and
 *   nothing is kept in the browser (no cookie, no sessionStorage, no localStorage).
 *   "session" waits for the site's consent control (none exists yet); "none" sends no
 *   analytics at all.
 */
import { CLARITY_PROJECT_ID } from "./config.ts";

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

/** The owner's analytics tags, read once from the site's own settings. */
export const analyticsTags: AnalyticsTags = {
  clarity: CLARITY_PROJECT_ID,
};

/** The site config shape other modules read (analyticsTags is its only member). */
export const siteConfig: SiteConfig = { analyticsTags };

/** Shape consumed by src/lib/track.ts: "<kind>:<id>" strings. */
export interface AnalyticsSettings {
  readonly analyticsTags: readonly string[];
}

/**
 * Derived from analyticsTags so the ids stay identical to the config: Clarity is the one
 * kind track.ts reports to, and the loader loads the tags themselves in the browser.
 */
export const analyticsSettings: AnalyticsSettings = {
  analyticsTags: analyticsTags.clarity ? [`clarity:${analyticsTags.clarity}`] : [],
};
