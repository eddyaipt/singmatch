/**
 * The site's own analytics settings — the single place this repository keeps the ids of
 * the measurement tags it loads. The ids are typed settings fields in this module (this
 * repo keeps them itself; there is no platform-managed copy to wait for), and Shipsite
 * keeps them current from the owner's settings, so a later id change needs no code
 * change outside this file. Two typed exports read them:
 *
 * - analyticsTags — the owner's tags keyed by vendor; src/lib/analyticsLoader.ts and
 *   src/lib/render.ts load/render them (the loader on production builds only);
 * - analyticsSettings.analyticsTags — the derived "<kind>:<id>" list src/lib/track.ts
 *   reads to report every recorded event to each kind listed there (Clarity is the kind
 *   it reports to). tests/clarity.test.ts asserts the Clarity id stays identical to
 *   CLARITY_PROJECT_ID in src/lib/config.ts, which remains the render.ts fallback.
 */

/** Plausible script location and the site domain it measures (both settings fields). */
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

/**
 * The owner's analytics tags — the single source in this repository, typed above. Safe
 * fallbacks: every field is optional and a missing key means only that the tag does not
 * load (see loadAnalyticsTags), while render.ts's Clarity snippet falls back to
 * CLARITY_PROJECT_ID when analyticsTags.clarity is unset.
 */
export const analyticsTags: AnalyticsTags = {
  ga4: "G-60T87XCGXL",
  clarity: "zkq2w4lj43",
  cloudflare: "a61129d7f7584fcbb76d13428b7960bc",
  gtm: "GTM-NPM8TWCP",
  plausible: {
    src: "https://plausible.shipsolo.io/js/script.js",
    domain: "singmatch.app",
  },
};

/** The settings object consumers may import (analyticsTags is its only field today). */
export const siteConfig: SiteConfig = { analyticsTags };

/** Shape consumed by src/lib/track.ts: "<kind>:<id>" strings. */
export interface AnalyticsSettings {
  readonly analyticsTags: readonly string[];
}

/**
 * Derived from analyticsTags so the ids stay identical to the settings above: Clarity is
 * the one kind track.ts reports to, and the loader loads the tags themselves in the browser.
 */
export const analyticsSettings: AnalyticsSettings = {
  analyticsTags: analyticsTags.clarity ? [`clarity:${analyticsTags.clarity}`] : [],
};
