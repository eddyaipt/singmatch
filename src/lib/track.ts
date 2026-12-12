/**
 * The site's one measurement helper (the plan's "Events" contract, mode "aggregate").
 *
 * Every plan event goes through track(name, params) exactly once per occurrence, and
 * page_view is emitted once per page view:
 *
 * - page_view — emitted here once at module init (src/main.ts imports this module on
 *   every generated page, and module code evaluates once per document; the analytics
 *   loader starts the same helper via startSiteEvents() on the production build), so
 *   repeated renders never send a second one; a manual track("page_view") deduplicates
 *   onto it.
 *   Props carry entrance: true when the page opens a visit (empty or cross-host
 *   referrer, not a reload) plus the referrer host and utm_source when there is one.
 * - export — reported when the visitor actually presses a download (a[download] or an
 *   element marked data-shipsite-export), never on load.
 * - task_start / task_complete / task_error / tool_job / cta_click — reported by the
 *   flows themselves, which call track() at the moment each actually happens. Nothing
 *   is synthesized: an event whose flow never occurs is never sent.
 *
 * Each reported event goes out three ways:
 *   1. kept in the in-memory buffer (trackedEvents(), installed as
 *      window.__singmatchEvents by src/main.ts for local inspection);
 *   2. to every analytics platform the page loads — Clarity here (window.clarity
 *      "event" + "set funnel_step", so a recording filters on one funnel step), and
 *      GA4 / Plausible the same way when their tags are present in the settings;
 *   3. POSTed to this site's Worker route /api/_site/events as {name, path, props,
 *      sid} (sendBeacon, else a keepalive fetch), which stores shipsite_events.
 *
 * The POST is fire-and-forget and silent: a missing or refused endpoint (local dev
 * servers have none, so localhost never POSTs) must never surface in the page. This
 * site measures in "aggregate" mode (src/lib/analyticsSettings.ts), so sid is always
 * "" and nothing is kept in the browser to measure — no cookie, no sessionStorage, no
 * localStorage. There is no session/sid mechanism in this repository yet (no consent
 * control), so aggregate is the mode the endpoint's empty-sid case covers; a session
 * mode would read the consented visit id where currentSid() sits below.
 */
import { analyticsSettings, analyticsTags, measurementConfigured } from "./analyticsSettings.ts";

export interface TrackedEvent {
  name: string;
  params: Record<string, string | number | boolean>;
  t: number;
}

const buffer: TrackedEvent[] = [];

/** The Worker route that stores shipsite_events (functions/api/_site/events.ts). */
const EVENTS_URL = "/api/_site/events";

declare global {
  interface Window {
    /** Queue function installed by the official Clarity loader snippet (render.ts). */
    clarity?: (...args: unknown[]) => void;
    /** gtag queue installed by analyticsLoader.ts when a GA4 tag is configured. */
    gtag?: (...args: unknown[]) => void;
    /** Plausible queue installed by the Plausible script when that tag is configured. */
    plausible?: (name: string, options?: { props?: Record<string, string | number | boolean> }) => void;
    /** Set once per page so a second evaluation of this module cannot re-send page_view. */
    __shipsitePageView?: boolean;
  }
}

/** True when analyticsTags (the site's own settings) list a Clarity tag. */
function clarityConfigured(): boolean {
  return analyticsSettings.analyticsTags.some((tag) => tag.startsWith("clarity:"));
}

/** True only in a browser document (vitest and build-time page generation have none). */
function inBrowser(): boolean {
  return typeof document !== "undefined" && typeof window !== "undefined";
}

/**
 * True only when the site's own settings configure measurement at all — a mode other
 * than "none" and at least one tag present in lib/site-config.json (see
 * measurementConfigured in src/lib/analyticsSettings.ts). "none" sends no analytics at
 * all; an unconfigured settings file reports nothing either.
 */
function measurementOn(): boolean {
  return measurementConfigured;
}

/**
 * The visit's id sent with each event. Aggregate mode sends none: every event is an
 * anonymous count and nothing is kept in the browser. A "session" mode would read the
 * consented visit id here; this repository has no consent control yet.
 */
function currentSid(): string {
  return "";
}

/** Local dev and preview servers serve no Worker route, so they never POST. */
function onLocalhost(): boolean {
  return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
}

/**
 * POST one event to the site's Worker as {name, path, props, sid}. sendBeacon first
 * (it also runs while the page unloads), else a keepalive fetch. Fire-and-forget and
 * silent: a 404/405/400 or a blocked request must never surface in the page.
 */
function postEvent(name: string, props: Record<string, string | number | boolean>): void {
  if (!inBrowser() || onLocalhost()) return;
  const body = JSON.stringify({ name, path: window.location.pathname, props, sid: currentSid() });
  try {
    if (typeof navigator.sendBeacon === "function") {
      const queued = navigator.sendBeacon(EVENTS_URL, new Blob([body], { type: "application/json" }));
      if (queued) return;
    }
  } catch {
    // sendBeacon unavailable or refused — fall through to the keepalive fetch
  }
  try {
    void fetch(EVENTS_URL, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body,
    }).catch(() => undefined);
  } catch {
    // measurement must never break the page
  }
}

/** The plan's page_view props: the entrance marker and, when there is one, where from. */
function entranceProps(): Record<string, string | number | boolean> {
  const props: Record<string, string | number | boolean> = {};
  let referrerHost: string | null = null;
  if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host !== window.location.hostname) referrerHost = host;
    } catch {
      referrerHost = null;
    }
  }
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const reloaded = navigation?.type === "reload";
  if ((document.referrer === "" || referrerHost !== null) && !reloaded) props.entrance = true;
  if (referrerHost !== null) props.referrer = referrerHost;
  const utmSource = new URLSearchParams(window.location.search).get("utm_source");
  if (utmSource) props.utm_source = utmSource;
  return props;
}

let pageViewSent = false;

/**
 * page_view — exactly one per page view. Guarded twice: by this module's flag (module
 * code evaluates once per document) and by a window flag, so neither repeated renders
 * nor a second evaluation of the bundle can send a duplicate.
 */
function emitPageView(): void {
  if (!inBrowser() || pageViewSent || window.__shipsitePageView) return;
  pageViewSent = true;
  window.__shipsitePageView = true;
  report("page_view", entranceProps());
}

/**
 * export — reported when the visitor actually presses a download: a[download] or any
 * element marked data-shipsite-export. A capture-phase listener sees the press before
 * any navigation; unless the press happens, nothing is reported.
 */
let exportsListened = false;

function listenForExports(): void {
  if (exportsListened) return;
  exportsListened = true;
  document.addEventListener(
    "click",
    (event: MouseEvent) => {
      const target = event.target;
      const pressed = target instanceof Element ? target.closest("a[download], [data-shipsite-export]") : null;
      if (pressed) track("export");
    },
    true,
  );
}

/** The one reporting path every plan event takes: loaded platforms, then the Worker. */
function report(name: string, params: Record<string, string | number | boolean>): void {
  if (!measurementOn() || !inBrowser()) return;
  if (clarityConfigured()) {
    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);
  }
  if (analyticsTags.ga4) window.gtag?.("event", name, params);
  const plausible = analyticsTags.plausible;
  if (plausible && plausible.src && plausible.domain) {
    window.plausible?.(name, { props: params });
  }
  postEvent(name, params);
}

export function track(name: string, params: Record<string, string | number | boolean> = {}): void {
  buffer.push({ name, params, t: Date.now() });
  if (buffer.length > 500) buffer.shift();
  if (name === "page_view") {
    // One page view per page: a manual call deduplicates onto the automatic one.
    emitPageView();
    return;
  }
  report(name, params);
}

export function trackedEvents(): readonly TrackedEvent[] {
  return buffer;
}

/**
 * Start the site_events helper: one page_view per page view plus the export listener —
 * the entry src/lib/analyticsLoader.ts calls on the production build (after its
 * __ANALYTICS_PRODUCTION_BUILD__ gate), so the loader code path itself reports
 * page_view and the plan's key events to POST /api/_site/events into shipsite_events.
 * Idempotent: the module init below already runs it wherever this module is imported
 * (src/main.ts on the tool pages), and emitPageView/listenForExports deduplicate, so
 * page_view still goes out exactly once per page view whether the loader, main.ts or
 * both ran.
 */
export function startSiteEvents(): void {
  if (!inBrowser()) return;
  emitPageView();
  listenForExports();
}

// Module init — runs once per page (src/main.ts imports this module on every generated
// page; src/lib/analyticsLoader.ts starts the same helper on the production build).
// Repeated renders re-run app code, never this module, so page_view goes out exactly
// once per page view.
startSiteEvents();
