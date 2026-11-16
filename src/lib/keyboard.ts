import { isBlack, keyboardMidis } from "./notes.ts";

export interface KeyboardRow {
  /** Inclusive MIDI range of the white keys in this row. */
  first: number;
  last: number;
  keys: number[];
}

/**
 * PRD B25 / §7: narrow screens show three rows C2–G3, A3–E5, F5–C7.
 * A black key belongs to the row of the white key just below it (so G#3 stays in row 1).
 */
export const NARROW_ROW_STARTS = [36, 57, 77]; // C2, A3, F5

export function splitRows(midis = keyboardMidis(), starts = NARROW_ROW_STARTS): KeyboardRow[] {
  const rows: KeyboardRow[] = starts.map((s) => ({ first: s, last: s, keys: [] }));
  for (const m of midis) {
    // row index = last start <= (white anchor of m)
    const anchor = isBlack(m) ? m - 1 : m;
    let idx = 0;
    for (let i = 0; i < starts.length; i++) if (anchor >= starts[i]) idx = i;
    rows[idx].keys.push(m);
  }
  for (const r of rows) {
    const whites = r.keys.filter((k) => !isBlack(k));
    r.first = whites[0];
    r.last = whites[whites.length - 1];
  }
  return rows;
}

export function singleRow(midis = keyboardMidis()): KeyboardRow[] {
  return [{ first: midis[0], last: midis[midis.length - 1], keys: midis }];
}
