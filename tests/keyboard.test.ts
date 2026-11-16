import { describe, expect, it } from "vitest";
import { singleRow, splitRows } from "../src/lib/keyboard.ts";
import { isBlack, scientificName } from "../src/lib/notes.ts";

describe("narrow keyboard: three rows C2–G3 / A3–E5 / F5–C7 (PRD B25, §7)", () => {
  const rows = splitRows();
  it("row ranges", () => {
    expect(rows.map((r) => [scientificName(r.first), scientificName(r.last)])).toEqual([
      ["C2", "G3"],
      ["A3", "E5"],
      ["F5", "C7"],
    ]);
  });
  it("12 white keys per row; black 9/8/8; all 61 keys exactly once", () => {
    expect(rows.map((r) => r.keys.filter((k) => !isBlack(k)).length)).toEqual([12, 12, 12]);
    expect(rows.map((r) => r.keys.filter(isBlack).length)).toEqual([9, 8, 8]);
    const all = rows.flatMap((r) => r.keys);
    expect(all.length).toBe(61);
    expect(new Set(all).size).toBe(61);
  });
  it("G#3 stays with G3 in row 1; A#3 in row 2; no black key after C7", () => {
    expect(rows[0].keys.map(scientificName)).toContain("G#3");
    expect(rows[1].keys.map(scientificName)).toContain("A#3");
    expect(rows[2].keys.map(scientificName).at(-1)).toBe("C7");
  });
  it("desktop: one row with all keys", () => {
    const one = singleRow();
    expect(one.length).toBe(1);
    expect(one[0].keys.length).toBe(61);
  });
});
