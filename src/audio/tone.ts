/**
 * Synthesized tones only (K3: sample licensing not closed, so no samples are shipped or fetched).
 * Never uses any reference-site audio asset.
 *
 * PRD B24/TC-9 behaviour kept: target notes try a sample first with a 2500 ms preload timeout and
 * fall back to a 900 ms sine. With TONES.sampleBaseUrl = null the sample step is skipped at once.
 */
import { TONES } from "../lib/config.ts";
import { midiToFreq } from "../lib/notes.ts";

export interface Playing {
  done: Promise<void>;
  stop(): void;
}

/** Soft synthesized "keyboard" voice for key previews (additive partials with a decay). */
export function playKeyTone(ctx: AudioContext, midi: number, out: AudioNode = ctx.destination): Playing {
  const f = midiToFreq(midi);
  const now = ctx.currentTime;
  const dur = TONES.keyPreviewMs / 1000;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.22, now + 0.008);
  master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  master.connect(out);
  const partials: [number, number][] = [
    [1, 1],
    [2, 0.35],
    [3, 0.12],
    [4, 0.06],
  ];
  const oscs = partials
    .filter(([m]) => f * m < ctx.sampleRate / 2)
    .map(([m, g]) => {
      const o = ctx.createOscillator();
      o.type = m === 1 ? "triangle" : "sine";
      o.frequency.value = f * m;
      const gn = ctx.createGain();
      gn.gain.value = g;
      o.connect(gn).connect(master);
      o.start(now);
      o.stop(now + dur + 0.05);
      return o;
    });
  return finish(ctx, oscs, master, dur);
}

function playSine(ctx: AudioContext, midi: number, ms: number, out: AudioNode): Playing {
  const now = ctx.currentTime;
  const dur = ms / 1000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.3, now + 0.02);
  g.gain.setValueAtTime(0.3, now + dur - 0.06);
  g.gain.linearRampToValueAtTime(0, now + dur);
  g.connect(out);
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.value = midiToFreq(midi);
  o.connect(g);
  o.start(now);
  o.stop(now + dur + 0.02);
  return finish(ctx, [o], g, dur);
}

function finish(ctx: AudioContext, oscs: OscillatorNode[], master: GainNode, durSec: number): Playing {
  let resolve!: () => void;
  const done = new Promise<void>((r) => (resolve = r));
  let finished = false;
  const end = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    resolve();
  };
  const timer = window.setTimeout(end, durSec * 1000 + 40);
  return {
    done,
    stop() {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
        for (const o of oscs) o.stop(ctx.currentTime + 0.08);
      } catch {
        /* already stopped */
      }
      end();
    },
  };
}

/** Tries to get a decoded sample within the preload timeout; resolves null if none. */
async function loadSample(ctx: AudioContext, midi: number): Promise<AudioBuffer | null> {
  if (!TONES.sampleBaseUrl) return null; // K3: no licensed sample source configured
  const url = `${TONES.sampleBaseUrl}/${midi}.mp3`;
  const timeout = new Promise<null>((r) => window.setTimeout(() => r(null), TONES.samplePreloadTimeoutMs));
  const load = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => ctx.decodeAudioData(b))
    .catch(() => null);
  return Promise.race([load, timeout]);
}

export async function playTargetTone(ctx: AudioContext, midi: number, out: AudioNode): Promise<Playing> {
  const buf = await loadSample(ctx, midi);
  if (!buf) return playSine(ctx, midi, TONES.fallbackSineMs, out);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  src.connect(g).connect(out);
  src.start();
  let resolve!: () => void;
  const done = new Promise<void>((r) => (resolve = r));
  src.onended = () => resolve();
  return {
    done,
    stop() {
      try {
        src.stop();
      } catch {
        /* noop */
      }
      resolve();
    },
  };
}
