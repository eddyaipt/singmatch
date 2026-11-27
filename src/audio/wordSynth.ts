/**
 * Small original synthesizer for the starter word list.
 * It spells a word as short tones and noise bursts, then the game plays that buffer backwards.
 * This is a practice voice, not a recorded speaker.
 */
import { floatToInt16, reverseClip, type PcmClip } from "./wav.ts";

const SAMPLE_RATE = 16000;

interface Phoneme {
  kind: "vowel" | "noise" | "gap";
  ms: number;
  f0?: number;
  f1?: number;
  f2?: number;
}

const PHONEMES: Record<string, Phoneme> = {
  a: { kind: "vowel", ms: 110, f0: 150, f1: 730, f2: 1090 },
  e: { kind: "vowel", ms: 100, f0: 160, f1: 530, f2: 1840 },
  i: { kind: "vowel", ms: 90, f0: 170, f1: 270, f2: 2290 },
  o: { kind: "vowel", ms: 110, f0: 145, f1: 450, f2: 800 },
  u: { kind: "vowel", ms: 100, f0: 155, f1: 300, f2: 870 },
  y: { kind: "vowel", ms: 90, f0: 165, f1: 400, f2: 2000 },
  ee: { kind: "vowel", ms: 130, f0: 175, f1: 270, f2: 2300 },
  oo: { kind: "vowel", ms: 130, f0: 140, f1: 300, f2: 870 },
  ai: { kind: "vowel", ms: 140, f0: 155, f1: 600, f2: 1700 },
  ay: { kind: "vowel", ms: 140, f0: 155, f1: 550, f2: 1800 },
  oa: { kind: "vowel", ms: 140, f0: 145, f1: 450, f2: 900 },
  ou: { kind: "vowel", ms: 140, f0: 148, f1: 450, f2: 1100 },
  ow: { kind: "vowel", ms: 140, f0: 148, f1: 500, f2: 1000 },
  ea: { kind: "vowel", ms: 120, f0: 165, f1: 400, f2: 2000 },
  ch: { kind: "noise", ms: 70 },
  sh: { kind: "noise", ms: 80 },
  th: { kind: "noise", ms: 60 },
  ph: { kind: "noise", ms: 70 },
  wh: { kind: "noise", ms: 60 },
  ng: { kind: "noise", ms: 70 },
  qu: { kind: "noise", ms: 70 },
  ck: { kind: "noise", ms: 50 },
  b: { kind: "noise", ms: 40 },
  c: { kind: "noise", ms: 45 },
  d: { kind: "noise", ms: 40 },
  f: { kind: "noise", ms: 60 },
  g: { kind: "noise", ms: 45 },
  h: { kind: "noise", ms: 40 },
  j: { kind: "noise", ms: 55 },
  k: { kind: "noise", ms: 40 },
  l: { kind: "vowel", ms: 70, f0: 150, f1: 400, f2: 1200 },
  m: { kind: "vowel", ms: 70, f0: 140, f1: 280, f2: 900 },
  n: { kind: "vowel", ms: 60, f0: 145, f1: 280, f2: 1400 },
  p: { kind: "noise", ms: 35 },
  r: { kind: "vowel", ms: 60, f0: 140, f1: 420, f2: 1300 },
  s: { kind: "noise", ms: 70 },
  t: { kind: "noise", ms: 35 },
  v: { kind: "noise", ms: 55 },
  w: { kind: "vowel", ms: 60, f0: 140, f1: 300, f2: 700 },
  x: { kind: "noise", ms: 70 },
  z: { kind: "noise", ms: 60 },
};

const DIGRAPHS = ["ch", "sh", "th", "ph", "wh", "ng", "qu", "ck", "ee", "oo", "ai", "ay", "oa", "ou", "ow", "ea"];

export function spellWord(word: string): Phoneme[] {
  const letters = word.toLowerCase().replace(/[^a-z]/g, "");
  const out: Phoneme[] = [];
  for (let i = 0; i < letters.length; ) {
    const two = letters.slice(i, i + 2);
    if (DIGRAPHS.includes(two) && PHONEMES[two]) {
      out.push(PHONEMES[two]);
      i += 2;
      continue;
    }
    out.push(PHONEMES[letters[i]] ?? { kind: "gap", ms: 40 });
    i += 1;
  }
  return out.length ? out : [{ kind: "gap", ms: 80 }];
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0 || 1;
}

function renderPhoneme(phoneme: Phoneme, seed: number): Int16Array {
  const frames = Math.max(1, Math.round((SAMPLE_RATE * phoneme.ms) / 1000));
  const out = new Int16Array(frames);
  let noise = seed;
  for (let i = 0; i < frames; i++) {
    const env = Math.sin((Math.PI * i) / frames);
    const t = i / SAMPLE_RATE;
    noise ^= noise << 13;
    noise ^= noise >>> 17;
    noise ^= noise << 5;
    const white = ((noise >>> 0) / 4294967295) * 2 - 1;
    let sample = 0;
    if (phoneme.kind === "vowel") {
      sample =
        env *
        (0.55 * Math.sin(2 * Math.PI * (phoneme.f0 ?? 150) * t) +
          0.28 * Math.sin(2 * Math.PI * (phoneme.f1 ?? 700) * t) +
          0.12 * Math.sin(2 * Math.PI * (phoneme.f2 ?? 1400) * t));
    } else if (phoneme.kind === "noise") {
      sample = env * white * 0.45;
    }
    out[i] = floatToInt16(sample);
  }
  return out;
}

/** Forward synthesized reading. The game does not play this until the word is revealed. */
export function synthesizeWord(word: string): PcmClip {
  const phonemes = spellWord(word);
  const seed = hashString(word.toLowerCase());
  const parts = phonemes.map((phoneme, index) => renderPhoneme(phoneme, seed + index * 17));
  const gap = Math.round(SAMPLE_RATE * 0.012);
  const frames = parts.reduce((sum, part) => sum + part.length, 0) + gap * parts.length;
  const channel = new Int16Array(frames);
  let cursor = 0;
  for (const part of parts) {
    channel.set(part, cursor);
    cursor += part.length + gap;
  }
  return { sampleRate: SAMPLE_RATE, channels: [channel], origin: "synth" };
}

/** Mystery audio: the synthesized word, reversed. Sample values are not scaled. */
export function mysteryClip(word: string): PcmClip {
  return reverseClip(synthesizeWord(word));
}
