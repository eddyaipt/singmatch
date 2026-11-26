/** On-device word round. Friends mode does not start a match. */
import { STARTER_WORD_LIST } from "../../data/starterWords.ts";

export type WordMode = "device" | "friends";
export type WordPhase = "idle" | "preparing" | "recording" | "mystery" | "revealed";

export interface WordSession {
  mode: WordMode;
  phase: WordPhase;
  wordIndex: number | null;
  hasCopy: boolean;
  error: string | null;
}

export function initialWord(): WordSession {
  return { mode: "device", phase: "idle", wordIndex: null, hasCopy: false, error: null };
}

export interface WordControls {
  newWord: boolean;
  playBackwards: boolean;
  record: boolean;
  reveal: boolean;
  playCopy: boolean;
  playFlipped: boolean;
  playForward: boolean;
}

export function wordControls(session: WordSession): WordControls {
  const busy = session.phase === "preparing" || session.phase === "recording";
  const device = session.mode === "device";
  const hasWord = device && session.wordIndex != null;
  return {
    newWord: device && !busy,
    playBackwards: hasWord && !busy,
    record: hasWord && !busy,
    reveal: hasWord && session.phase !== "revealed" && !busy,
    playCopy: device && session.hasCopy && !busy,
    playFlipped: device && session.hasCopy && !busy,
    playForward: device && session.phase === "revealed" && !busy,
  };
}

/** Pick a different index when the list has more than one word. `random` returns 0..1. */
export function pickNextIndex(length: number, previous: number, random: () => number = Math.random): number {
  if (length <= 1) return 0;
  const slot = Math.min(length - 2, Math.max(0, Math.floor(random() * (length - 1))));
  const index = slot >= previous && previous >= 0 ? slot + 1 : slot;
  return index;
}

export function wordAt(index: number | null): string | null {
  if (index == null || index < 0 || index >= STARTER_WORD_LIST.words.length) return null;
  return STARTER_WORD_LIST.words[index];
}
