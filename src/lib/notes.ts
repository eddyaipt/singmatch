import { A4_HZ } from "./config.ts";

export type Notation = "letter" | "fixed-do";

const LETTER = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
/** Fixed do: C = do in every key; sharps shown as do#, re# … (PRD F8). */
const FIXED_DO = ["do", "do#", "re", "re#", "mi", "fa", "fa#", "sol", "sol#", "la", "la#", "ti"] as const;

export const A4_MIDI = 69;

export function midiToFreq(midi: number, a4 = A4_HZ): number {
  return a4 * Math.pow(2, (midi - A4_MIDI) / 12);
}

/** Continuous (fractional) MIDI number for a frequency. */
export function freqToMidiFloat(freq: number, a4 = A4_HZ): number {
  return A4_MIDI + 12 * Math.log2(freq / a4);
}

export function centsBetween(freq: number, ref: number): number {
  return 1200 * Math.log2(freq / ref);
}

export interface NearestNote {
  midi: number;
  /** Signed cents from the nearest equal-tempered note, in [-50, 50]. */
  cents: number;
  freq: number;
}

export function nearestNote(freq: number, a4 = A4_HZ): NearestNote {
  const m = freqToMidiFloat(freq, a4);
  const midi = Math.round(m);
  return { midi, cents: (m - midi) * 100, freq };
}

export function pitchClass(midi: number): number {
  return ((midi % 12) + 12) % 12;
}

export function octaveOf(midi: number): number {
  return Math.floor(midi / 12) - 1;
}

export function isBlack(midi: number): boolean {
  return LETTER[pitchClass(midi)].includes("#");
}

/** Scientific pitch notation, e.g. C4, C#4 (always English letters; used for aria-labels). */
export function scientificName(midi: number): string {
  return `${LETTER[pitchClass(midi)]}${octaveOf(midi)}`;
}

/** English fixed-do name with octave, e.g. do4, do#4, sol2. */
export function fixedDoName(midi: number): string {
  return `${FIXED_DO[pitchClass(midi)]}${octaveOf(midi)}`;
}

/** Per-locale note-name tables (from copy keys notes.letterNames / notes.fixedDoNames / notes.sharpSign). */
export interface NoteNames {
  letters: string[]; // 7 naturals C..B
  fixedDo: string[]; // 7 naturals do..ti/si
  sharp: string;
  /** Letter-mode black keys for pitch classes 1/3/6/8/10 (copy key notes.letterSharpNames). */
  letterSharps?: string[];
}

export const EN_NAMES: NoteNames = {
  letters: ["C", "D", "E", "F", "G", "A", "B"],
  fixedDo: ["do", "re", "mi", "fa", "sol", "la", "ti"],
  sharp: "#",
  letterSharps: ["C#", "D#", "F#", "G#", "A#"],
};

export function namesFromCsv(letters: string, fixedDo: string, sharp: string, letterSharps?: string): NoteNames {
  const a = letters.split(",").map((x) => x.trim());
  const b = fixedDo.split(",").map((x) => x.trim());
  if (a.length !== 7 || b.length !== 7) throw new Error("note name lists must have 7 entries");
  const out: NoteNames = { letters: a, fixedDo: b, sharp };
  if (letterSharps !== undefined) {
    const c = letterSharps.split(",").map((x) => x.trim());
    if (c.length !== 5) throw new Error("notes.letterSharpNames must have 5 entries");
    out.letterSharps = c;
  }
  return out;
}

const SHARP_INDEX: Record<number, number> = { 1: 0, 3: 1, 6: 2, 8: 3, 10: 4 };

const NATURAL_INDEX: Record<number, number> = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };

/**
 * Label = name + (sharp) + octave (copy i18n-notes §1). Octave numbers are kept in both modes
 * (总管 default N5). Letter-mode black keys are data-driven from notes.letterSharpNames
 * (copy v2 §5): de = C#,D#,F#,G#,B, so B♭/A# shows "B" and B shows "H" (总管 default N1).
 * Without letterSharps, falls back to previous natural + sharp. Fixed-do: natural + sharp.
 */
export function noteLabel(midi: number, notation: Notation, names: NoteNames = EN_NAMES): string {
  const pc = pitchClass(midi);
  const oct = octaveOf(midi);
  const table = notation === "fixed-do" ? names.fixedDo : names.letters;
  if (notation === "letter" && names.letterSharps && pc in SHARP_INDEX) return `${names.letterSharps[SHARP_INDEX[pc]]}${oct}`;
  if (pc in NATURAL_INDEX) return `${table[NATURAL_INDEX[pc]]}${oct}`;
  return `${table[NATURAL_INDEX[pc - 1]]}${names.sharp}${oct}`;
}

/** Back-compat helper with English tables. */
export function noteName(midi: number, notation: Notation): string {
  return noteLabel(midi, notation, EN_NAMES);
}

/**
 * PRD B5 / AC-P0-3: aria-label always contains the scientific name.
 * template = copy key keyboard.keyAria ("{scientific}, {label}"). If the label equals the
 * scientific name (English letter mode) the scientific name is used once.
 */
export function keyAriaLabel(
  midi: number,
  notation: Notation,
  names: NoteNames = EN_NAMES,
  template = "{scientific}, {label}",
): string {
  const scientific = scientificName(midi);
  const label = noteLabel(midi, notation, names);
  if (label === scientific) return scientific;
  return template.replace("{scientific}", scientific).replace("{label}", label);
}

/** PRD G-2: keyboard range C2–C7. */
export const KEY_LOW = 36; // C2
export const KEY_HIGH = 96; // C7

export function keyboardMidis(): number[] {
  const out: number[] = [];
  for (let m = KEY_LOW; m <= KEY_HIGH; m++) out.push(m);
  return out;
}

/**
 * PRD X4 / copy FORMAT flag: numbers via Intl.NumberFormat(locale) (de/es decimal comma).
 * Meter: 1 decimal with sign; summary: integer with sign; Hz: 1 decimal.
 */
export function formatCentsMeter(cents: number, locale = "en"): string {
  const v = Math.round(cents * 10) / 10;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  }).format(v === 0 ? 0 : v);
}

export function formatCentsSummary(cents: number, locale = "en"): string {
  const v = Math.round(cents);
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0, signDisplay: "exceptZero" }).format(v === 0 ? 0 : v);
}

export function formatHz(freq: number, locale = "en"): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    useGrouping: false,
  }).format(freq);
}
