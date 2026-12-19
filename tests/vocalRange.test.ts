import { describe, expect, it } from "vitest";
import {
  acceptVocalFrame,
  classifyVoiceTypes,
  formatRangeSpan,
  initialVocalRange,
  isVocalPitchFrame,
  type VocalRangeState,
} from "../src/lib/vocalRange.ts";

describe("vocal range helpers", () => {
  it("gates out silence, low clarity, and out-of-bounds frequencies", () => {
    expect(isVocalPitchFrame(0.001, 220, 0.98)).toBe(false);
    expect(isVocalPitchFrame(0.05, 220, 0.7)).toBe(false);
    expect(isVocalPitchFrame(0.05, 30, 0.98)).toBe(false);
    expect(isVocalPitchFrame(0.05, 2500, 0.98)).toBe(false);
    expect(isVocalPitchFrame(0.05, 220, 0.95)).toBe(true);
  });

  it("requires 4 steady frames before recording lowest or highest notes", () => {
    let s: VocalRangeState = { ...initialVocalRange(), step: "low" };
    // Single spike at E2 (82.41 Hz) should not lock lowest note yet.
    s = acceptVocalFrame(s, { rms: 0.05, freq: 82.41, clarity: 0.96 });
    expect(s.lowest).toBeNull();
    // 3 more steady frames at A2 (110 Hz) mixed reset jitter, then 4 steady A2 frames lock A2.
    s = acceptVocalFrame(s, { rms: 0.05, freq: 110, clarity: 0.96 });
    s = acceptVocalFrame(s, { rms: 0.05, freq: 110.2, clarity: 0.96 });
    s = acceptVocalFrame(s, { rms: 0.05, freq: 109.8, clarity: 0.96 });
    expect(s.lowest).toBeNull(); // E2 + 3x A2 exceeded ±1 semitone jitter
    s = acceptVocalFrame(s, { rms: 0.05, freq: 110.1, clarity: 0.96 });
    expect(s.lowest?.note).toBe("A2");

    // Step to high and sing C5 (523.25 Hz) steadily for 4 frames.
    s = { ...s, step: "high", recentMidis: [], recentFreqs: [] };
    for (let i = 0; i < 4; i++) {
      s = acceptVocalFrame(s, { rms: 0.05, freq: 523.25, clarity: 0.96 });
    }
    expect(s.highest?.note).toBe("C5");
  });

  it("computes octave and semitone span accurately", () => {
    const span = formatRangeSpan(45, 69); // A2 to A4
    expect(span.semitones).toBe(24);
    expect(span.octaves).toBe(2);
    expect(span.remainderSemitones).toBe(0);
    expect(span.label).toBe("2 octaves (24 semitones)");

    const wide = formatRangeSpan(40, 69); // E2 to A4
    expect(wide.semitones).toBe(29);
    expect(wide.label).toBe("2 octaves, 5 semitones (29 semitones)");
  });

  it("ranks standard choral voice type references sensibly", () => {
    expect(classifyVoiceTypes(45, 69)[0].id).toBe("baritone");
    expect(classifyVoiceTypes(60, 84)[0].id).toBe("soprano");
    expect(classifyVoiceTypes(40, 64)[0].id).toBe("bass");
    expect(classifyVoiceTypes(53, 77)[0].id).toBe("alto");
  });
});
