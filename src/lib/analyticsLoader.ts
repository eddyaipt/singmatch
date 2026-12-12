/**
 * Client-side analytics loader — this static site's equivalent of the platform kit's
 * "use client" analytics component: an ordinary module that renders nothing and, once
 * per page after mount, appends the owner's measurement tags to document.head and
 * starts the site's site_events helper (startSiteEvents, src/lib/track.ts), which
 * reports page_view once per page view and the plan's key events as POST
 * /api/_site/events into the shipsite_events D1 table.
 * render.ts puts its <script type="module"> tag in every generated page's head, and
 * module scripts execute after the document is parsed — the mount-effect equivalent.
 *
 * Production builds only: the loader runs when __ANALYTICS_PRODUCTION_BUILD__ is true,
 * provided by the define in vite.config.ts (the equivalent of
 * NEXT_PUBLIC_BUILD_ENV=production). The dev server, vitest and vite-node page
 * generation resolve it to false, so previews and development inject no analytics.
 *
 * Every tag is read from analyticsTags (lib/site-config.json, via analyticsSettings.ts):
 * no id is hardcoded here, each tag is injected only when its key is present, and every
 * URL in this file is one of the vendor addresses below.
 */
"use client";

import { analyticsTags, measurementConfigured, type PlausibleTag } from "./analyticsSettings.ts";
import { startSiteEvents } from "./track.ts";

declare const __ANALYTICS_PRODUCTION_BUILD__: boolean;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

/** The Clarity queue function (window.clarity), which carries the pending-call buffer. */
type ClarityStub = ((...args: unknown[]) => void) & { q?: unknown[] };

let loaded = false;

function appendScript(src: string, attributes: Readonly<Record<string, string>> = {}): void {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

/** GA4: the gtag bootstrap as ordinary code, then the loader script. */
function loadGa4(ga4Id: string): void {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", ga4Id);
  appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`);
}

/**
 * Clarity: the queue bootstrap as ordinary code, then the tag script. Never loaded twice:
 * render.ts's official manual snippet has already installed Clarity on every public page,
 * so there the config-driven tag emitted at build time is the one Clarity instance.
 */
function loadClarity(clarityId: string): void {
  if (window.clarity) return;
  const stub: ClarityStub = function () {
    const q = stub.q || (stub.q = []);
    q.push(arguments);
  };
  window.clarity = stub;
  appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`);
}

/** GTM: the dataLayer gtm.start event as ordinary code, then the container script. */
function loadGtm(gtmId: string): void {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
  appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
}

/** Cloudflare Web Analytics: the beacon script carrying its token attribute. */
function loadCloudflareBeacon(token: string): void {
  appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
    "data-cf-beacon": JSON.stringify({ token }),
  });
}

/** Plausible: src and data-domain both come from the config, never hardcoded here. */
function loadPlausible(plausible: PlausibleTag): void {
  appendScript(plausible.src, { "data-domain": plausible.domain });
}

/**
 * Inject each owner tag once per page, on the production build only, then start the
 * site_events helper on the same gate: it reports page_view once per page view and the
 * plan's key events as POST /api/_site/events, and is a no-op when the settings
 * configure no measurement (measurementConfigured) or this is not a production build.
 */
export function loadAnalyticsTags(): void {
  if (loaded) return;
  if (typeof document === "undefined") return;
  if (!__ANALYTICS_PRODUCTION_BUILD__) return;
  loaded = true;
  if (analyticsTags.ga4) loadGa4(analyticsTags.ga4);
  if (analyticsTags.clarity) loadClarity(analyticsTags.clarity);
  if (analyticsTags.gtm) loadGtm(analyticsTags.gtm);
  if (analyticsTags.cloudflare) loadCloudflareBeacon(analyticsTags.cloudflare);
  const plausible = analyticsTags.plausible;
  if (plausible?.src && plausible.domain) loadPlausible(plausible);
  if (measurementConfigured) startSiteEvents();
}

/**
 * The head tag render.ts emits on every page so the bundled module above is fetched and
 * executed once per page (a build-time string with no runtime effect of its own).
 */
export function analyticsLoaderHtml(): string {
  return `<script type="module" src="/src/lib/analyticsLoader.ts"></script>`;
}

// Module scripts execute after parsing, so document.head is ready here — the equivalent
// of the platform kit's mount-effect call.
if (typeof document !== "undefined") loadAnalyticsTags();
