/**
 * Event helper (PRD §10, D11 pending).
 * Events are kept in memory only so the event list can be reviewed in a local session:
 * no cookies, no storage. This static site has no POST endpoint, so nothing is sent to
 * /api/_site/events here.
 *
 * The one live measurement path is Microsoft Clarity, whose tag the site owns in
 * src/lib/analyticsSettings.ts (analyticsTags). Every recorded event is reported there
 * with the literal window.clarity?.("event", name) followed by
 * window.clarity?.("set", "funnel_step", name), so Clarity's recordings can be opened
 * filtered on one funnel step.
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
  }
}

/** True when analyticsTags (the site's own settings) list a Clarity tag. */
function clarityConfigured(): boolean {
  return analyticsSettings.analyticsTags.some((tag) => tag.startsWith("clarity:"));
}

export function track(name: string, params: Record<string, string | number | boolean> = {}): void {
  buffer.push({ name, params, t: Date.now() });
  if (buffer.length > 500) buffer.shift();
  if (clarityConfigured() && typeof window !== "undefined") {
    window.clarity?.("event", name);
    window.clarity?.("set", "funnel_step", name);
  }
}

export function trackedEvents(): readonly TrackedEvent[] {
  return buffer;
}
