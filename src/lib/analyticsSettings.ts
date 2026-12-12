/**
 * The site's own analytics settings — the single place this repository keeps the ids of
 * the measurement tags it loads (this repo has no platform-managed lib/site-config.json).
 * src/lib/track.ts reads analyticsTags from here.
 *
 * Microsoft Clarity is the tag installed on the live site (https://singmatch.app): the
 * official loader snippet that render.ts emits on every public page uses the same project
 * id as CLARITY_PROJECT_ID in src/lib/config.ts, and tests/clarity.test.ts asserts the
 * two stay identical.
 */

export interface AnalyticsSettings {
  /**
   * Measurement tags the page loads, once each, as "<kind>:<id>". For every event it
   * records, the helper reports the event to each kind listed here — for Clarity with
   * the literal window.clarity?.("event", name) followed by
   * window.clarity?.("set", "funnel_step", name).
   */
  analyticsTags: readonly string[];
}

export const analyticsSettings: AnalyticsSettings = {
  analyticsTags: ["clarity:zkq2w4lj43"],
};
