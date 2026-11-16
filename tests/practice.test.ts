import { describe, expect, it } from "vitest";
import { initialPracticeState, isValidPitch, practiceReducer, type PracticeEvent, type PracticeState } from "../src/lib/practice.ts";

const run = (s: PracticeState, es: PracticeEvent[], silenceMs = 4000) => es.reduce((a, e) => practiceReducer(a, e, silenceMs), s);
const frame = (t: number, freq: number, rms = 0.05, clarity = 0.95): PracticeEvent => ({ type: "FRAME", frame: { t, rms, freq, clarity } });

describe("valid pitch definition (PRD P3 / TC-6)", () => {
  it("50–2200 Hz, RMS ≥ 0.004, clarity ≥ 0.9", () => {
    expect(isValidPitch({ freq: 440, rms: 0.004, clarity: 0.9 })).toBe(true);
    expect(isValidPitch({ freq: 49, rms: 0.1, clarity: 0.99 })).toBe(false);
    expect(isValidPitch({ freq: 2201, rms: 0.1, clarity: 0.99 })).toBe(false);
    expect(isValidPitch({ freq: 440, rms: 0.0039, clarity: 0.99 })).toBe(false);
    expect(isValidPitch({ freq: 440, rms: 0.1, clarity: 0.89 })).toBe(false);
  });
});

describe("Live practice states P0–P6 + errors (PRD §5)", () => {
  it("P0 → P1 → P2 → P3 → P4 → P6", () => {
    let s = initialPracticeState();
    expect(s.phase).toBe("idle");
    s = run(s, [{ type: "REQUEST" }]);
    expect(s.phase).toBe("requesting");
    s = run(s, [{ type: "REQUEST" }]); // AC-P1-1: no double request
    expect(s.phase).toBe("requesting");
    s = run(s, [{ type: "GRANTED", t: 0 }]);
    expect(s.phase).toBe("listening");
    s = run(s, [frame(100, 261.6)]);
    expect(s.phase).toBe("live");
    expect(s.last?.freq).toBe(261.6);
    s = run(s, [frame(200, 0, 0.0001, 0)]);
    expect(s.phase).toBe("held"); // AC-P4-1: reading kept
    expect(s.last?.freq).toBe(261.6);
    s = run(s, [{ type: "STOP" }]);
    expect(s.phase).toBe("stopped");
    expect(s.last?.freq).toBe(261.6);
  });
  it("P5: quiet hint after T_silence, unclear hint when loud but unpitched; cleared by a pitch", () => {
    let s = run(initialPracticeState(), [{ type: "REQUEST" }, { type: "GRANTED", t: 0 }]);
    s = run(s, [frame(1000, 0, 0.0001, 0), frame(3999, 0, 0.0001, 0)]);
    expect(s.silenceHint).toBeNull();
    s = run(s, [frame(4001, 0, 0.0001, 0)]);
    expect(s.silenceHint).toBe("quiet");
    s = run(s, [frame(4100, 300)]);
    expect(s.silenceHint).toBeNull();
    s = run(s, [frame(5000, 300, 0.05, 0.5), frame(6000, 300, 0.05, 0.5), frame(8200, 300, 0.05, 0.5)]);
    expect(s.silenceHint).toBe("unclear");
  });
  it("hung prompt flag and cancel", () => {
    let s = run(initialPracticeState(), [{ type: "REQUEST" }, { type: "PROMPT_HUNG" }]);
    expect(s.promptHung).toBe(true);
    s = run(s, [{ type: "STOP" }]);
    expect(s.phase).toBe("idle");
    expect(s.promptHung).toBe(false);
  });
  it("errors: banner kept, button usable again; success clears it", () => {
    for (const error of ["denied", "no-getusermedia", "no-audiocontext", "no-device", "failed", "insecure"] as const) {
      const s = run(initialPracticeState(), [{ type: "REQUEST" }, { type: "FAILED", error }]);
      expect(s.error).toBe(error);
      expect(s.phase).toBe("idle");
      expect(run(s, [{ type: "REQUEST" }]).phase).toBe("requesting"); // AC-PE-1
    }
    const ok = run(initialPracticeState(), [{ type: "REQUEST" }, { type: "FAILED", error: "denied" }, { type: "REQUEST" }, { type: "GRANTED", t: 1 }]);
    expect(ok.error).toBeNull();
  });
  it("device lost while listening keeps the last note (stopped) with an error", () => {
    let s = run(initialPracticeState(), [{ type: "REQUEST" }, { type: "GRANTED", t: 0 }, frame(10, 440)]);
    s = run(s, [{ type: "FAILED", error: "device-lost" }]);
    expect(s.phase).toBe("stopped");
    expect(s.error).toBe("device-lost");
  });
  it("suspended AudioContext flag", () => {
    expect(run(initialPracticeState(), [{ type: "AUDIO_SUSPENDED", value: true }]).audioSuspended).toBe(true);
  });
});
