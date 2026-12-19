/**
 * Pure state and calculation helpers for the browser Vocal Range Test.
 * Tracks steady monophonic vocal frames across lowest-note and highest-note steps,
 * computes interval span in octaves/semitones, and matches general choral reference ranges.
 */
import { DETECTION } from "./config.ts";
import { nearestNote, scientificName } from "./notes.ts";

export type VocalRangeStep = "idle" | "low" | "high" | "done";

export interface VocalPitchSample {
  midi: number;
  freq: number;
  note: string;
}

export interface VoiceTypeReference {
  id: string;
  label: string;
  lowMidi: number;
  highMidi: number;
  rangeText: string;
}

export const VOICE_TYPE_REFERENCES: readonly VoiceTypeReference[] = [
  { id: "bass", label: "Bass", lowMidi: 40, highMidi: 64, rangeText: "E2 – E4" },
  { id: "baritone", label: "Baritone", lowMidi: 45, highMidi: 69, rangeText: "A2 – A4" },
  { id: "tenor", label: "Tenor", lowMidi: 48, highMidi: 72, rangeText: "C3 – C5" },
  { id: "alto", label: "Alto", lowMidi: 53, highMidi: 77, rangeText: "F3 – F5" },
  { id: "mezzo", label: "Mezzo-Soprano", lowMidi: 57, highMidi: 81, rangeText: "A3 – A5" },
  { id: "soprano", label: "Soprano", lowMidi: 60, highMidi: 84, rangeText: "C4 – C6" },
];

/** Typical vocal pitch bounds for microphone range tracking (approx. G1 to A6). */
export const VOCAL_RANGE_LIMITS = {
  minHz: 49,
  maxHz: 1760,
  minMidi: 31, // G1
  maxMidi: 93, // A6
  stableFrames: 4,
  maxSemitoneJitter: 1,
} as const;

export interface RangeSpan {
  semitones: number;
  octaves: number;
  remainderSemitones: number;
  label: string;
}

/** Format a vocal span between two MIDI notes in octaves and semitones. */
export function formatRangeSpan(lowMidi: number, highMidi: number): RangeSpan {
  const semitones = Math.max(0, Math.round(highMidi - lowMidi));
  const octaves = Math.floor(semitones / 12);
  const remainderSemitones = semitones % 12;
  const parts: string[] = [];
  if (octaves > 0) parts.push(`${octaves} ${octaves === 1 ? "octave" : "octaves"}`);
  if (remainderSemitones > 0 || octaves === 0) {
    parts.push(`${remainderSemitones} ${remainderSemitones === 1 ? "semitone" : "semitones"}`);
  }
  return {
    semitones,
    octaves,
    remainderSemitones,
    label: `${parts.join(", ")} (${semitones} ${semitones === 1 ? "semitone" : "semitones"})`,
  };
}

/** Rank standard choral voice-type reference ranges by overlap and midpoint closeness. */
export function classifyVoiceTypes(lowMidi: number, highMidi: number): VoiceTypeReference[] {
  const low = Math.min(lowMidi, highMidi);
  const high = Math.max(lowMidi, highMidi);
  const mid = (low + high) / 2;
  const scored = VOICE_TYPE_REFERENCES.map((ref) => {
    const overlap = Math.max(0, Math.min(high, ref.highMidi) - Math.max(low, ref.lowMidi));
    const refSpan = ref.highMidi - ref.lowMidi;
    const refMid = (ref.lowMidi + ref.highMidi) / 2;
    const overlapRatio = refSpan > 0 ? overlap / refSpan : 0;
    const midDiff = Math.abs(mid - refMid);
    const score = overlapRatio * 100 - midDiff * 2;
    return { ref, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 2).map((item) => item.ref);
}

export interface VocalRangeState {
  step: VocalRangeStep;
  current: VocalPitchSample | null;
  lowest: VocalPitchSample | null;
  highest: VocalPitchSample | null;
  recentMidis: number[];
  recentFreqs: number[];
}

export function initialVocalRange(): VocalRangeState {
  return {
    step: "idle",
    current: null,
    lowest: null,
    highest: null,
    recentMidis: [],
    recentFreqs: [],
  };
}

/** Check whether a raw detector frame passes clarity, RMS, and vocal frequency gates. */
export function isVocalPitchFrame(rms: number, freq: number, clarity: number): boolean {
  return (
    rms >= DETECTION.minRms &&
    clarity >= DETECTION.minClarity &&
    Number.isFinite(freq) &&
    freq >= VOCAL_RANGE_LIMITS.minHz &&
    freq <= VOCAL_RANGE_LIMITS.maxHz
  );
}

function medianNumber(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/**
 * Push one detector frame into the vocal range state.
 * A note updates lowest/highest only after `stableFrames` consecutive valid frames
 * agree within `maxSemitoneJitter`, preventing transient clicks from skewing the range.
 */
export function acceptVocalFrame(
  state: VocalRangeState,
  frame: { rms: number; freq: number; clarity: number },
): VocalRangeState {
  if (state.step !== "low" && state.step !== "high") return state;
  if (!isVocalPitchFrame(frame.rms, frame.freq, frame.clarity)) {
    return state.recentMidis.length || state.current
      ? { ...state, current: null, recentMidis: [], recentFreqs: [] }
      : state;
  }

  const nearest = nearestNote(frame.freq);
  if (nearest.midi < VOCAL_RANGE_LIMITS.minMidi || nearest.midi > VOCAL_RANGE_LIMITS.maxMidi) {
    return state;
  }

  const current: VocalPitchSample = {
    midi: nearest.midi,
    freq: frame.freq,
    note: scientificName(nearest.midi),
  };

  const recentMidis = [...state.recentMidis, nearest.midi].slice(-VOCAL_RANGE_LIMITS.stableFrames);
  const recentFreqs = [...state.recentFreqs, frame.freq].slice(-VOCAL_RANGE_LIMITS.stableFrames);

  if (recentMidis.length < VOCAL_RANGE_LIMITS.stableFrames) {
    return { ...state, current, recentMidis, recentFreqs };
  }

  const minRecent = Math.min(...recentMidis);
  const maxRecent = Math.max(...recentMidis);
  if (maxRecent - minRecent > VOCAL_RANGE_LIMITS.maxSemitoneJitter) {
    return { ...state, current, recentMidis, recentFreqs };
  }

  const stableMidi = Math.round(medianNumber(recentMidis));
  const stableFreq = medianNumber(recentFreqs);
  const stableSample: VocalPitchSample = {
    midi: stableMidi,
    freq: stableFreq,
    note: scientificName(stableMidi),
  };

  let lowest = state.lowest;
  let highest = state.highest;

  if (state.step === "low") {
    if (!lowest || stableSample.midi < lowest.midi) lowest = stableSample;
  } else if (state.step === "high") {
    if (!highest || stableSample.midi > highest.midi) highest = stableSample;
  }

  return {
    ...state,
    current,
    lowest,
    highest,
    recentMidis,
    recentFreqs,
  };
}
