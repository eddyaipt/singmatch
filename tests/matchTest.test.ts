import { describe, expect, it } from "vitest";
import {
  DEFAULT_MATCH_CONFIG,
  initialMatchState,
  matchReducer,
  normalizeRounds,
  pickTarget,
  summary,
  type MatchConfig,
  type MatchEvent,
  type MatchState,
} from "../src/lib/matchTest.ts";
import { midiToFreq } from "../src/lib/notes.ts";

function seq(values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}
function run(s: MatchState, events: MatchEvent[], rng = seq([0.1, 0.5, 0.9]), cfg = DEFAULT_MATCH_CONFIG) {
  for (const e of events) s = matchReducer(s, e, rng, cfg);
  return s;
}
const sing = (s: MatchState, centsOff = 0) => [s.target ? midiToFreq(s.target) * Math.pow(2, centsOff / 1200) : 0];

describe("rounds input (PRD T0, D7 placeholder)", () => {
  it("AC-T0-1: 0 → 1, 2.7 → 2; default 3; junk → 3", () => {
    expect(normalizeRounds(0)).toBe(1);
    expect(normalizeRounds("2.7")).toBe(2);
    expect(normalizeRounds(-5)).toBe(1);
    expect(normalizeRounds("")).toBe(3);
    expect(normalizeRounds("abc")).toBe(3);
    expect(initialMatchState().roundsSetting).toBe(3);
  });
  it("D7 placeholder cap = 20 (configurable; null = no cap)", () => {
    expect(normalizeRounds(999)).toBe(20);
    expect(normalizeRounds(999, { ...DEFAULT_MATCH_CONFIG, maxRounds: null })).toBe(999);
  });
});

describe("target picking (PRD B23)", () => {
  it("never repeats the previous target (AC-T1-1)", () => {
    let last: number | null = null;
    const rng = Math.random;
    for (let i = 0; i < 500; i++) {
      const t = pickTarget(DEFAULT_MATCH_CONFIG.targets, last, {}, rng);
      expect(t).not.toBe(last);
      expect(DEFAULT_MATCH_CONFIG.targets).toContain(t);
      last = t;
    }
  });
  it("weights missed notes by 1 + min(3, missCount)", () => {
    const targets = [60, 62];
    // weights: 60 → 1+3=4 (capped), 62 → 1 ; total 5 → rng 0.79 lands in 60 (4/5=0.8)
    expect(pickTarget(targets, null, { 60: 10 }, () => 0.79)).toBe(60);
    expect(pickTarget(targets, null, { 60: 10 }, () => 0.81)).toBe(62);
  });
});

describe("Match test state machine (PRD §6 T0–T6)", () => {
  it("full 3-round flow with the T1→T2→T3→T4 cycle", () => {
    let s = run(initialMatchState(), [{ type: "START" }]);
    expect(s.phase).toBe("playing");
    expect(s.index).toBe(0);
    s = run(s, [{ type: "PLAY_DONE" }]);
    expect(s.phase).toBe("awaiting");
    s = run(s, [{ type: "RECORD_STARTED" }]);
    expect(s.phase).toBe("recording");
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: sing(s, 5) }]);
    expect(s.phase).toBe("feedback");
    expect(s.lastTake?.kind).toBe("in-tune");
    s = run(s, [{ type: "FEEDBACK_DONE" }]);
    expect(s.phase).toBe("playing");
    expect(s.index).toBe(1);
    s = run(s, [{ type: "PLAY_DONE" }, { type: "RECORD_STARTED" }]);
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: sing(s, 45) }, { type: "FEEDBACK_DONE" }]);
    s = run(s, [{ type: "PLAY_DONE" }, { type: "RECORD_STARTED" }]);
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: sing(s, -40) }, { type: "FEEDBACK_DONE" }]);
    expect(s.phase).toBe("done");
    expect(s.endedEarly).toBe(false);
    expect(s.records.map((r) => r.result.kind)).toEqual(["in-tune", "sharp", "flat"]);
    expect(summary(s)).toEqual({ inTune: 1, judged: 3 });
  });
  it("replay while awaiting sets/clears the replaying flag", () => {
    let s = run(initialMatchState(), [{ type: "START" }, { type: "PLAY_DONE" }, { type: "REPLAY" }]);
    expect(s.replaying).toBe(true);
    s = run(s, [{ type: "REPLAY_DONE" }]);
    expect(s.replaying).toBe(false);
    expect(s.phase).toBe("awaiting");
  });
  it("T5: mic unavailable keeps the round (no advance, Record stays)", () => {
    let s = run(initialMatchState(), [{ type: "START" }, { type: "PLAY_DONE" }, { type: "MIC_UNAVAILABLE" }]);
    expect(s.phase).toBe("awaiting");
    expect(s.micRequired).toBe(true);
    expect(s.records.length).toBe(0);
    s = run(s, [{ type: "START_OVER" }]);
    expect(s.phase).toBe("form");
  });
  it("AC-T2-1: no automatic timeout — awaiting stays until the user acts", () => {
    const s = run(initialMatchState(), [{ type: "START" }, { type: "PLAY_DONE" }, { type: "FEEDBACK_DONE" }]);
    expect(s.phase).toBe("awaiting");
  });
  it("AC-T6-1: End test in round 2 counts only judged rounds", () => {
    let s = run(initialMatchState(), [{ type: "START" }, { type: "PLAY_DONE" }, { type: "RECORD_STARTED" }]);
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: sing(s) }, { type: "FEEDBACK_DONE" }, { type: "END" }]);
    expect(s.phase).toBe("done");
    expect(s.endedEarly).toBe(true);
    expect(summary(s)).toEqual({ inTune: 1, judged: 1 });
  });
  it("D8 default (fail-advance): no clear voice counts as not in tune and advances", () => {
    let s = run(initialMatchState(), [{ type: "START" }, { type: "PLAY_DONE" }, { type: "RECORD_STARTED" }]);
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: [] }]);
    expect(s.phase).toBe("feedback");
    expect(s.lastTake).toEqual({ kind: "no-pitch" });
    expect(s.records.length).toBe(1);
    s = run(s, [{ type: "FEEDBACK_DONE" }]);
    expect(s.index).toBe(1);
  });
  it("D8 option B (retry): no clear voice does not consume the round", () => {
    const cfg: MatchConfig = { ...DEFAULT_MATCH_CONFIG, noPitchPolicy: "retry" };
    let s = run(initialMatchState(cfg), [{ type: "START" }, { type: "PLAY_DONE" }, { type: "RECORD_STARTED" }], seq([0.3]), cfg);
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: [] }], seq([0.3]), cfg);
    expect(s.phase).toBe("awaiting");
    expect(s.index).toBe(0);
    expect(s.records.length).toBe(0);
    expect(s.lastTake).toEqual({ kind: "no-pitch" });
  });
  it("Start over keeps the user's rounds (PRD B22); Same settings again restarts", () => {
    let s = run(initialMatchState(), [{ type: "SET_ROUNDS", value: 5 }, { type: "START" }]);
    expect(s.total).toBe(5);
    s = run(s, [{ type: "START_OVER" }]);
    expect(s.phase).toBe("form");
    expect(s.roundsSetting).toBe(5);
    s = run(s, [{ type: "SET_ROUNDS", value: 1 }, { type: "START" }, { type: "PLAY_DONE" }, { type: "RECORD_STARTED" }]);
    s = run(s, [{ type: "STOP_RECORD", pitchesHz: sing(s) }, { type: "FEEDBACK_DONE" }]);
    expect(s.phase).toBe("done");
    s = run(s, [{ type: "SAME_AGAIN" }]);
    expect(s.phase).toBe("playing");
    expect(s.total).toBe(1);
    expect(s.records.length).toBe(0);
    s = run(s, [{ type: "END" }, { type: "CHANGE_SETTINGS" }]);
    expect(s.phase).toBe("form");
  });
  it("ignores out-of-phase events", () => {
    const s0 = initialMatchState();
    expect(run(s0, [{ type: "PLAY_DONE" }, { type: "STOP_RECORD", pitchesHz: [440] }, { type: "END" }])).toEqual(s0);
  });
});
