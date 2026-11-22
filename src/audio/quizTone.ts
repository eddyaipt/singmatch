/**
 * Short synthesized quiz tones. Separate from the Match 900 ms sine and the
 * 1.2 s key preview. No samples. Every note uses the same peak and envelope
 * so loudness and length are not a clue.
 */
import { midiToFreq } from "../lib/notes.ts";

export const QUIZ_PEAK = 0.08;
export const NOISE_PEAK = 0.012;
export const NOTE_SEC = 0.7;
export const INTERVAL_NOTE_SEC = 0.6;
export const INTERVAL_GAP_SEC = 0.25;
const ATTACK = 0.015;
const RELEASE = 0.04;

export interface TonePlan {
  kind: "sine" | "noise";
  hz: number | null;
  startAt: number;
  attack: number;
  holdEnd: number;
  endAt: number;
  peak: number;
}

export function planSine(midi: number, startAt: number, seconds = NOTE_SEC, peak = QUIZ_PEAK): TonePlan {
  const endAt = startAt + seconds;
  return {
    kind: "sine",
    hz: midiToFreq(midi),
    startAt,
    attack: ATTACK,
    holdEnd: Math.max(startAt + ATTACK, endAt - RELEASE),
    endAt,
    peak,
  };
}

/** Volume check with no tonal oscillator. */
export function planNoise(startAt: number): TonePlan {
  const seconds = 0.4;
  const endAt = startAt + seconds;
  return { kind: "noise", hz: null, startAt, attack: 0.01, holdEnd: endAt - 0.03, endAt, peak: NOISE_PEAK };
}

/** Two equal sines. The gap does not depend on the interval. */
export function planInterval(root: number, semitones: number, startAt: number): TonePlan[] {
  const second = startAt + INTERVAL_NOTE_SEC + INTERVAL_GAP_SEC;
  return [planSine(root, startAt, INTERVAL_NOTE_SEC), planSine(root + semitones, second, INTERVAL_NOTE_SEC)];
}

export interface PlayingGraph {
  endAt: number;
  stop(): void;
}

export function startGraph(ctx: AudioContext, plans: TonePlan[]): PlayingGraph {
  let stopped = false;
  const stops: Array<() => void> = [];
  let endAt = 0;
  for (const plan of plans) {
    endAt = Math.max(endAt, plan.endAt);
    const gain = ctx.createGain();
    const floor = 0.0001;
    gain.gain.setValueAtTime(floor, plan.startAt);
    gain.gain.exponentialRampToValueAtTime(plan.peak, plan.startAt + plan.attack);
    gain.gain.setValueAtTime(plan.peak, plan.holdEnd);
    gain.gain.exponentialRampToValueAtTime(floor, plan.endAt);
    gain.connect(ctx.destination);
    if (plan.kind === "sine") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = plan.hz ?? 0;
      osc.connect(gain);
      osc.start(plan.startAt);
      osc.stop(plan.endAt + 0.02);
      stops.push(() => {
        try {
          osc.stop();
        } catch {
          /* already stopped */
        }
      });
    } else {
      const frames = Math.max(1, Math.ceil((plan.endAt - plan.startAt) * ctx.sampleRate));
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(gain);
      src.start(plan.startAt);
      src.stop(plan.endAt + 0.02);
      stops.push(() => {
        try {
          src.stop();
        } catch {
          /* already stopped */
        }
      });
    }
    stops.push(() => {
      try {
        gain.disconnect();
      } catch {
        /* already disconnected */
      }
    });
  }
  return {
    endAt,
    stop() {
      if (stopped) return;
      stopped = true;
      for (const stop of stops) stop();
    },
  };
}
