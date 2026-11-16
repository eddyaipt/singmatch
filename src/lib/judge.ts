import { MATCH } from "./config.ts";
import { centsBetween } from "./notes.ts";

export type TakeResult =
  | { kind: "in-tune"; cents: number; medianHz: number }
  | { kind: "sharp"; cents: number; medianHz: number }
  | { kind: "flat"; cents: number; medianHz: number }
  | { kind: "no-pitch" };

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Cents from target after choosing the octave shift (±octaves) that minimises |cents|. */
export function octaveAlignedCents(freq: number, targetHz: number, octaves = MATCH.octaveSearch): number {
  let best = Infinity;
  for (let k = -octaves; k <= octaves; k++) {
    const c = centsBetween(freq, targetHz * Math.pow(2, k));
    if (Math.abs(c) < Math.abs(best)) best = c;
  }
  return best;
}

/**
 * PRD T4: no valid samples → no-pitch; else median Hz → align within ±2 octaves →
 * round cents → |c| ≤ 30 in tune, >30 positive sharp, otherwise flat.
 */
export function judgeTake(pitchesHz: number[], targetHz: number, threshold: number = MATCH.inTuneCents): TakeResult {
  const valid = pitchesHz.filter((f) => Number.isFinite(f) && f > 0);
  if (valid.length === 0) return { kind: "no-pitch" };
  const medianHz = median(valid);
  const cents = Math.round(octaveAlignedCents(medianHz, targetHz));
  const c = Object.is(cents, -0) ? 0 : cents;
  if (Math.abs(c) <= threshold) return { kind: "in-tune", cents: c, medianHz };
  return c > 0 ? { kind: "sharp", cents: c, medianHz } : { kind: "flat", cents: c, medianHz };
}
