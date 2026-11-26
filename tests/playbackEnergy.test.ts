import { describe, expect, it } from "vitest";
import { hottestColumn, playbackEnergy, WAVE_COLUMNS, WAVE_WINDOW_SECONDS } from "../src/audio/playbackEnergy.ts";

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
});
