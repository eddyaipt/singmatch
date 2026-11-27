import { describe, expect, it } from "vitest";
import { displayLevels, hottestColumn, playbackEnergy, WAVE_COLUMNS, WAVE_WINDOW_SECONDS } from "../src/audio/playbackEnergy.ts";
import { waveBars } from "../src/ui/reverseWave.ts";

describe("playback energy follows the buffer being heard", () => {
  it("puts a full-scale impulse in the column under the playhead and drops it when the window moves on", () => {
    const rate = 8000;
    const samples = new Int16Array(rate);
    samples[1000] = 32767;
    const early = playbackEnergy([samples], rate, 0);
    const late = playbackEnergy([samples], rate, 0.9);
    expect(early).toHaveLength(WAVE_COLUMNS);
    expect(Math.max(...early)).toBeGreaterThan(0.9);
    expect(Math.max(...late)).toBe(0);
    const column = hottestColumn(early);
    const windowFrames = Math.round(WAVE_WINDOW_SECONDS * rate);
    const expected = Math.floor((1000 / windowFrames) * WAVE_COLUMNS);
    expect(Math.abs(column - expected)).toBeLessThanOrEqual(1);
  });

  it("reads every channel, so a right-channel peak is visible at its own time", () => {
    const rate = 8000;
    const left = new Int16Array(rate);
    const right = new Int16Array(rate);
    right[6000] = -28000;
    const before = playbackEnergy([left, right], rate, 0.1);
    const during = playbackEnergy([left, right], rate, 0.75);
    expect(Math.max(...before)).toBe(0);
    expect(Math.max(...during)).toBeCloseTo(28000 / 32768, 5);
  });

  it("returns a flat zero envelope for silence and an empty list when there is no buffer", () => {
    expect(playbackEnergy([new Int16Array(1000)], 8000, 0.2).every((value) => value === 0)).toBe(true);
    expect(playbackEnergy([], 8000, 0)).toEqual([]);
  });

  it("stretches the loud slice toward full height and keeps real silence flat", () => {
    const shown = displayLevels([0.04, 0.4, 0]);
    expect(shown[1]).toBe(1);
    expect(shown[0]).toBeLessThan(0.45);
    expect(shown[2]).toBe(0);
    expect(displayLevels([0, 0.005, 0.008])).toEqual([0, 0, 0]);
  });
});

describe("reverse waveform bars", () => {
  it("draws a tall centered bar for a loud column and nothing for silence", () => {
    const loud = waveBars([1], 640, 108);
    const quiet = waveBars([0.15], 640, 108);
    const silent = waveBars([0, 0, 0], 640, 108);
    const empty = waveBars(null, 640, 108);
    expect(loud).toHaveLength(1);
    expect(loud[0].height).toBeGreaterThan(108 * 0.8);
    expect(loud[0].y).toBeCloseTo((108 - loud[0].height) / 2, 5);
    expect(quiet[0].height).toBeLessThan(loud[0].height * 0.25);
    expect(silent).toEqual([]);
    expect(empty).toEqual([]);
  });
});
