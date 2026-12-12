/**
 * The site's single event-reporting helper (PRD §10; Shipsite change "Single reporting
 * helper for page_view and key events").
 *
 * One helper, one send path. Everything this site reports goes through track() (or
 * trackPageView() for the page view), which
 *
 * 1. keeps the event in the in-memory buffer so a local session can review it
 *    (window.__singmatchEvents, wired in src/main.ts);
 * 2. reports it to Microsoft Clarity — the one vendor kind listed in
 *    analyticsSettings.analyticsTags (the site's own settings module; ids are never
 *    hardcoded here and never read from a site-config file);
 * 3. POSTs {name, path, props, sid} to the site's own /api/_site/events endpoint (the
 *    Pages Function that writes shipsite_events in the site's D1), fire-and-forget:
 *    navigator.sendBeacon first, fetch with keepalive as the fallback. Failures are
 *    swallowed — measurement must never break the tool.
 *
 * sid is a per-session visit id: 16 lowercase hex characters made once per browsing
 * session with crypto.getRandomValues and kept in sessionStorage (never a cookie, never
 * localStorage, never derived from the address or the browser). A new tab or a cleared
 * session gets a fresh id; when storage or crypto is unavailable the event still goes
 * out as an anonymous count with an empty sid.
 *
 * page_view is reported once per page load, from src/lib/analyticsLoader.ts (the module
 * script every page already runs). The plan's key events (task_start, task_complete,
 * export, task_error) are reported by their call sites at the moment each actually
 * happens — track() invents no events and never re-reports one.
 */
import { analyticsSettings } from "./analyticsSettings.ts";

export interface TrackedEvent {
  name: string;
  params: Record<string, string | number | boolean>;
  t: number;
}

const buffer: TrackedEvent[] = [];

declare global {
  interface Window {
    /** Queue function installed by the official Clarity loader snippet (render.ts). */
    clarity?: (...args: unknown[]) => void;
    /** gtag queue installed by the GA4 bootstrap (analyticsLoader.ts, production builds). */
    gtag?: (...args: unknown[]) => void;
    /** Plausible queue function installed by the Plausible script (analyticsLoader.ts). */
    plausible?: (...args: unknown[]) => void;
  }
}

/** True when analyticsTags (the site's own settings) list a Clarity tag. */
function clarityConfigured(): boolean {
  return analyticsSettings.analyticsTags.some((tag) => tag.startsWith("clarity:"));
}

/** The site's own endpoint: the Pages Function that stores shipsite_events in D1. */
const EVENTS_ENDPOINT = "/api/_site/events";

/** sessionStorage key of the per-session visit id. */
const SID_STORAGE_KEY = "shipsite_sid";

/** Session visit id, created once per browsing session and cached for this page load. */
let sid: string | null = null;

/** True once page_view has been reported on this page load. */
let pageViewReported = false;

/** 16 lowercase hex characters from crypto.getRandomValues. */
function randomHex16(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const byte of bytes) hex += byte.toString(16).padStart(2, "0");
  return hex;
}

/**
 * The browsing session's visit id: read from sessionStorage, generated there once per
 * session when absent. Returns "" when storage or crypto is unavailable (private modes),
 * so the event still goes out as an anonymous count instead of failing.
 */
function sessionId(): string {
  if (sid !== null) return sid;
  sid = "";
  if (typeof crypto === "undefined" || typeof crypto.getRandomValues !== "function") return sid;
  try {
    const stored = window.sessionStorage.getItem(SID_STORAGE_KEY);
    if (stored !== null && /^[0-9a-f]{16}$/.test(stored)) {
      sid = stored;
    } else {
      sid = randomHex16();
      window.sessionStorage.setItem(SID_STORAGE_KEY, sid);
    }
  } catch {
    // sessionStorage can throw (storage disabled): report without an id.
  }
  return sid;
}

/** The page path every event carries (the page, never the full address). */
function pagePath(): string {
  if (typeof location === "undefined") return "/";
  return location.pathname || "/";
}

/** The payload shape POSTed to /api/_site/events. */
interface EventPayload {
  name: string;
  path: string;
  props: Record<string, string | number | boolean>;
  sid: string;
}

/**
 * Fire-and-forget POST of one event to /api/_site/events. navigator.sendBeacon first so
 * the report also survives page unload; fetch with keepalive as the fallback (including
 * when the beacon queue refuses the entry). Never awaited and never surfaced.
 */
function postEvent(payload: EventPayload): void {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      if (navigator.sendBeacon(EVENTS_ENDPOINT, new Blob([body], { type: "application/json" }))) return;
    }
    if (typeof fetch !== "function") return;
    void fetch(EVENTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // A failed report must never touch the UI.
  }
}

/**
 * Report to the measurement platforms the page has actually loaded: their queue functions
 * only exist once the owner's tags (ids read from analyticsSettings by analyticsLoader.ts,
 * production builds) ran, so the guards make this a production-only path. Clarity also
 * gets funnel_step so its recordings open filtered on one funnel step.
 */
function reportToPlatforms(name: string, props: Record<string, string | number | boolean>): void {
  try {
    window.gtag?.("event", name, props);
  } catch {
    // Vendor queues must never break the page.
  }
  try {
    window.plausible?.(name, { props });
  } catch {
    // Vendor queues must never break the page.
  }
  if (clarityConfigured()) {
    try {
      window.clarity?.("event", name);
      window.clarity?.("set", "funnel_step", name);
    } catch {
      // Vendor queues must never break the page.
    }
  }
}

/**
 * THE reporting helper. Every event this site reports goes through here — once per
 * occurrence, at the moment it happens, with the caller's own short props. Nothing is
 * invented here and nothing is reported twice.
 */
export function track(name: string, params: Record<string, string | number | boolean> = {}): void {
  buffer.push({ name, params, t: Date.now() });
  if (buffer.length > 500) buffer.shift();
  if (typeof window === "undefined") return;
  reportToPlatforms(name, params);
  postEvent({ name, path: pagePath(), props: params, sid: sessionId() });
}

/** page_view props: entrance marking plus where the visit came from, when there is one. */
function pageViewProps(): Record<string, string | number | boolean> {
  const props: Record<string, string | number | boolean> = {};
  if (typeof document === "undefined") return props;
  let referrerHost = "";
  try {
    if (document.referrer) {
      const parsed = new URL(document.referrer);
      if (parsed.hostname && parsed.host !== location.host) referrerHost = parsed.hostname;
    }
  } catch {
    // A malformed referrer is not an entrance source.
  }
  let reloaded = false;
  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    reloaded = nav?.type === "reload";
  } catch {
    reloaded = false;
  }
  // An entrance opens a visit: no referrer or another host, and not a reload.
  if ((referrerHost !== "" || !document.referrer) && !reloaded) props.entrance = true;
  if (referrerHost) props.referrer = referrerHost;
  try {
    const source = new URL(location.href).searchParams.get("utm_source");
    if (source) props.utm_source = source.slice(0, 64);
  } catch {
    // No utm_source without a parsable address.
  }
  return props;
}

/**
 * Report page_view — exactly once per page load. src/lib/analyticsLoader.ts calls this
 * from the module script every page runs; later calls are no-ops, so nothing can
 * double-report the page view.
 */
export function trackPageView(): void {
  if (pageViewReported) return;
  pageViewReported = true;
  track("page_view", pageViewProps());
}

export function trackedEvents(): readonly TrackedEvent[] {
  return buffer;
}
