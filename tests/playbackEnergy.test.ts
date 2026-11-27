import { describe, expect, it } from "vitest";
import { hottestColumn, playbackEnergy, WAVE_COLUMNS } from "../src/audio/playbackEnergy.ts";
import { waveBars } from "../src/ui/reverseWave.ts";

function tone(rate: number, seconds: number, hz: number, amplitude: number, from = 0, to = seconds): Int16Array {
  const samples = new Int16Array(Math.round(rate * seconds));
  const start = Math.round(rate * from);
  const end = Math.min(samples.length, Math.round(rate * to));
  for (let i = start; i < end; i++) samples[i] = Math.round(Math.sin((2 * Math.PI * hz * i) / rate) * amplitude);
  return samples;
}

describe("fixed-position playback energy", () => {
  it("keeps a steady tone in the same bar while time moves", () => {
    const rate = 8000;
    const samples = tone(rate, 1, 440, 26000);
    const early = playbackEnergy([samples], rate, 0.12);
    const later = playbackEnergy([samples], rate, 0.4);
    expect(early).toHaveLength(WAVE_COLUMNS);
    expect(hottestColumn(early)).toBe(hottestColumn(later));
    expect(Math.max(...early)).toBeGreaterThan(0.85);
    expect(Math.max(...later)).toBeGreaterThan(0.85);
  });

  it("draws a quiet tone much shorter than the same tone played loud", () => {
    const rate = 8000;
    const loud = playbackEnergy([tone(rate, 0.5, 440, 26000)], rate, 0.2);
    const quiet = playbackEnergy([tone(rate, 0.5, 440, 900)], rate, 0.2);
    expect(Math.max(...loud)).toBe(1);
    expect(Math.max(...quiet)).toBeLessThan(0.6);
    expect(Math.max(...quiet)).toBeGreaterThan(0.2);
    expect(hottestColumn(loud)).toBe(hottestColumn(quiet));
  });

  it("reads the buffer it is given, including a reversed take and a right-only channel", () => {
    const rate = 8000;
    const late = tone(rate, 1, 440, 26000, 0.75, 1);
    const reversed = new Int16Array(late.length);
    for (let i = 0; i < late.length; i++) reversed[i] = late[late.length - 1 - i];
    expect(Math.max(...playbackEnergy([late], rate, 0.1))).toBe(0);
    expect(Math.max(...playbackEnergy([reversed], rate, 0.1))).toBeGreaterThan(0.85);
    const right = new Int16Array(rate);
    for (let i = 0; i < right.length; i++) right[i] = Math.round(Math.sin((2 * Math.PI * 880 * i) / rate) * -24000);
    const both = playbackEnergy([new Int16Array(rate), right], rate, 0.2);
    expect(Math.max(...both)).toBeGreaterThan(0.85);
    expect(playbackEnergy([new Int16Array(1000)], rate, 0.2).every((value) => value === 0)).toBe(true);
    expect(playbackEnergy([], rate, 0)).toEqual([]);
  });
});

describe("reverse waveform bars", () => {
  it("keeps each bar in a fixed slot and scales height with level", () => {
    const loud = waveBars([1, 0.2], 640, 108);
    const swapped = waveBars([0.2, 1], 640, 108);
    const silent = waveBars([0, 0, 0], 640, 108);
    expect(loud).toHaveLength(2);
    expect(loud[0].x).toBeCloseTo(swapped[0].x, 5);
    expect(loud[0].height).toBeGreaterThan(108 * 0.8);
    expect(loud[1].height).toBeLessThan(loud[0].height * 0.25);
    expect(loud[0].y).toBeCloseTo((108 - loud[0].height) / 2, 5);
    expect(silent).toEqual([]);
    expect(waveBars(null, 640, 108)).toEqual([]);
  });
});
