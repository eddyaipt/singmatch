/**
 * The site's own analytics settings — the single place this repository keeps the ids of
 * the measurement tags it loads. The ids live once in lib/site-config.json (this repo
 * keeps that file itself; there is no platform-managed copy to wait for), and Shipsite
 * keeps analyticsTags there current from the owner's settings, so a later id change
 * needs no code. Two typed exports read it:
 *
 * - analyticsTags — the owner's tags keyed by vendor; src/lib/analyticsLoader.ts and
 *   src/lib/render.ts load/render them (the loader on production builds only);
 * - analyticsSettings.analyticsTags — the derived "<kind>:<id>" list src/lib/track.ts
 *   reads to report every recorded event to each kind listed there (Clarity is the kind
 *   it reports to). tests/clarity.test.ts asserts the Clarity id stays identical to
 *   CLARITY_PROJECT_ID in src/lib/config.ts, which remains the render.ts fallback.
 */
import siteConfigJson from "../../lib/site-config.json";

/** Plausible script location and the site domain it measures (both from the config). */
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

/** lib/site-config.json, read once (Vite inlines the JSON into every bundle). */
export const siteConfig: SiteConfig = siteConfigJson;

/** The owner's analytics tags (lib/site-config.json → analyticsTags). */
export const analyticsTags: AnalyticsTags = siteConfig.analyticsTags;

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
