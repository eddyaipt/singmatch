/**
 * Equal-temperament interval sizes used by the listening check.
 * Names are the usual minor / major / perfect names for that many semitones
 * (Wikipedia "Interval (music)", chromatic table, retrieved 2026-11-22).
 * The same number of semitones can have another staff spelling; this tool
 * names the size, not a spelling.
 */
export interface IntervalDef {
  id: string;
  semitones: number;
  name: string;
}

export const SMALL_INTERVALS: readonly IntervalDef[] = [
  { id: "m3", semitones: 3, name: "minor third" },
  { id: "P4", semitones: 5, name: "perfect fourth" },
  { id: "P5", semitones: 7, name: "perfect fifth" },
];

export const EXPANDED_INTERVALS: readonly IntervalDef[] = [
  { id: "M2", semitones: 2, name: "major second" },
  { id: "m3", semitones: 3, name: "minor third" },
  { id: "M3", semitones: 4, name: "major third" },
  { id: "P4", semitones: 5, name: "perfect fourth" },
  { id: "P5", semitones: 7, name: "perfect fifth" },
  { id: "P8", semitones: 12, name: "octave" },
];

export type IntervalSetId = "small" | "expanded";

export function intervalSet(id: IntervalSetId): readonly IntervalDef[] {
  return id === "expanded" ? EXPANDED_INTERVALS : SMALL_INTERVALS;
}

export function intervalById(set: IntervalSetId, id: string): IntervalDef | undefined {
  return intervalSet(set).find((x) => x.id === id);
}
