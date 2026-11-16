import { describe, expect, it } from "vitest";
import { judgeTake, median, octaveAlignedCents } from "../src/lib/judge.ts";
import { midiToFreq } from "../src/lib/notes.ts";

const A4 = 440;
const c = (f: number, cents: number) => f * Math.pow(2, cents / 1200);

describe("judging (PRD T4, AC-T4-1)", () => {
  it("median", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(Number.isNaN(median([]))).toBe(true);
  });
  it("A4 440 → in tune; A3 220 → in tune (octave aligned)", () => {
    expect(judgeTake([440], A4).kind).toBe("in-tune");
    expect(judgeTake([220], A4)).toMatchObject({ kind: "in-tune", cents: 0 });
    expect(judgeTake([110], A4).kind).toBe("in-tune"); // 2 octaves down
  });
  it("A4 +35 → Sharp by 35; A4 −31 → Flat by 31", () => {
    expect(judgeTake([c(A4, 35)], A4)).toMatchObject({ kind: "sharp", cents: 35 });
    expect(judgeTake([c(A4, -31)], A4)).toMatchObject({ kind: "flat", cents: -31 });
  });
  it("±30 boundary is in tune", () => {
    expect(judgeTake([c(A4, 30)], A4).kind).toBe("in-tune");
    expect(judgeTake([c(A4, -30)], A4).kind).toBe("in-tune");
    expect(judgeTake([c(A4, 30.6)], A4).kind).toBe("sharp"); // rounds to 31
  });
  it("uses the median, so a stray outlier does not flip the result", () => {
    expect(judgeTake([440, 441, 439, 900, 440], A4).kind).toBe("in-tune");
  });
  it("no samples → no-pitch", () => {
    expect(judgeTake([], A4)).toEqual({ kind: "no-pitch" });
    expect(judgeTake([0, NaN], A4)).toEqual({ kind: "no-pitch" });
  });
  it("octave search limited to ±2 octaves", () => {
    const target = midiToFreq(60);
    expect(Math.abs(octaveAlignedCents(target * 8, target))).toBeCloseTo(1200, 6);
  });
});
