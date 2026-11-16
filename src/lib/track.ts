/**
 * Analytics placeholder (PRD §10, D11 pending).
 * Events are kept in memory only so the event list can be reviewed in a local session.
 * Nothing is sent anywhere, no cookies, no storage, no third-party script.
 */
export interface TrackedEvent {
  name: string;
  params: Record<string, string | number | boolean>;
  t: number;
}

const buffer: TrackedEvent[] = [];

export function track(name: string, params: Record<string, string | number | boolean> = {}): void {
  buffer.push({ name, params, t: Date.now() });
  if (buffer.length > 500) buffer.shift();
}

export function trackedEvents(): readonly TrackedEvent[] {
  return buffer;
}
