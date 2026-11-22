import { intervalSet, type IntervalSetId } from "./intervals.ts";
import { mulberry32, shuffle, type Rng } from "./rng.ts";

/** C4. Octave is not part of the note-name score. */
export const NOTE_LOW = 60;
/** B5. Highest note the note-name round may play. */
export const NOTE_HIGH = 83;
/** Interval roots stay inside C4–B4. */
export const ROOT_LOW = 60;
export const ROOT_HIGH = 71;
/** No interval note is scheduled above B5. */
export const MAX_MIDI = 83;

export const NOTE_COUNT = 12;
export const CHECK_COUNT = 10;
/** Training can be ended early. This cap only stops an endless round. */
export const TRAINING_CAP = 24;

export interface NoteQuestion {
  kind: "note";
  midi: number;
  pitchClass: number;
}

export interface IntervalQuestion {
  kind: "interval";
  root: number;
  semitones: number;
  intervalId: string;
}

export type Question = NoteQuestion | IntervalQuestion;

/** One question per pitch class. Octave is 0 (C4–B4) or 1 (C5–B5) and is not scored. */
export function makeNoteQuestions(seed: number): NoteQuestion[] {
  const rng = mulberry32(seed);
  const classes = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], rng);
  return classes.map((pitchClass) => {
    const octave = rng.nextInt(2);
    const midi = NOTE_LOW + pitchClass + octave * 12;
    if (midi < NOTE_LOW || midi > NOTE_HIGH) throw new Error("note outside C4–B5");
    return { kind: "note", midi, pitchClass };
  });
}

export function makeIntervalQuestion(set: IntervalSetId, rng: Rng): IntervalQuestion {
  const pool = intervalSet(set);
  const pick = pool[rng.nextInt(pool.length)];
  const maxRoot = Math.min(ROOT_HIGH, MAX_MIDI - pick.semitones);
  if (maxRoot < ROOT_LOW) throw new Error("interval does not fit under the pitch ceiling");
  const root = ROOT_LOW + rng.nextInt(maxRoot - ROOT_LOW + 1);
  const top = root + pick.semitones;
  if (top > MAX_MIDI || root < ROOT_LOW || root > ROOT_HIGH) throw new Error("interval root out of range");
  return { kind: "interval", root, semitones: pick.semitones, intervalId: pick.id };
}

export function makeIntervalQuestions(seed: number, set: IntervalSetId, count: number): IntervalQuestion[] {
  const rng = mulberry32(seed);
  return Array.from({ length: count }, () => makeIntervalQuestion(set, rng));
}
