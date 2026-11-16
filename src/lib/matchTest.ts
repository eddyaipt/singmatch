/**
 * Pure Match test (PRD "Pitch Test") state machine.
 * T0 form → T1 playing → T2 awaiting → T3 recording → T4 feedback → … → T6 done.
 * T5 (mic required) is a flag on T2.
 */
import { MATCH } from "./config.ts";
import { judgeTake, type TakeResult } from "./judge.ts";
import { midiToFreq } from "./notes.ts";

export type Phase = "form" | "playing" | "awaiting" | "recording" | "feedback" | "done";

export interface RoundRecord {
  target: number; // MIDI
  result: TakeResult;
}

export interface MatchConfig {
  targets: readonly number[];
  minRounds: number;
  maxRounds: number | null;
  defaultRounds: number;
  noPitchPolicy: "fail-advance" | "retry";
  inTuneCents: number;
}

export const DEFAULT_MATCH_CONFIG: MatchConfig = {
  targets: MATCH.targetMidis,
  minRounds: MATCH.minRounds,
  maxRounds: MATCH.maxRounds,
  defaultRounds: MATCH.defaultRounds,
  noPitchPolicy: MATCH.noPitchPolicy,
  inTuneCents: MATCH.inTuneCents,
};

export interface MatchState {
  phase: Phase;
  /** What the user typed / last chosen (kept by Start over, PRD B22). */
  roundsSetting: number;
  /** Rounds of the running test. */
  total: number;
  /** 0-based index of the current round. */
  index: number;
  target: number | null;
  lastTarget: number | null;
  missCount: Record<number, number>;
  records: RoundRecord[];
  /** Feedback for the take being shown in T4 (or the retry message under D8=retry). */
  lastTake: TakeResult | null;
  /** T5: "Allow microphone access to record your answer." */
  micRequired: boolean;
  /** True while a replay of the target is sounding (PRD AC-T2-2: show "playing" again). */
  replaying: boolean;
  endedEarly: boolean;
}

export type MatchEvent =
  | { type: "SET_ROUNDS"; value: unknown }
  | { type: "START" }
  | { type: "PLAY_DONE" }
  | { type: "REPLAY" }
  | { type: "REPLAY_DONE" }
  | { type: "RECORD_STARTED" }
  | { type: "MIC_UNAVAILABLE" }
  | { type: "STOP_RECORD"; pitchesHz: number[] }
  | { type: "FEEDBACK_DONE" }
  | { type: "END" }
  | { type: "START_OVER" }
  | { type: "SAME_AGAIN" }
  | { type: "CHANGE_SETTINGS" };

/** PRD T0: integer, max(1, floor(x)); D7 cap applied if configured; junk → default. */
export function normalizeRounds(value: unknown, cfg: MatchConfig = DEFAULT_MATCH_CONFIG): number {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim());
  if (!Number.isFinite(n) || String(value ?? "").trim() === "") return cfg.defaultRounds;
  let r = Math.max(cfg.minRounds, Math.floor(n));
  if (cfg.maxRounds != null) r = Math.min(cfg.maxRounds, r);
  return r;
}

export function initialMatchState(cfg: MatchConfig = DEFAULT_MATCH_CONFIG): MatchState {
  return {
    phase: "form",
    roundsSetting: cfg.defaultRounds,
    total: cfg.defaultRounds,
    index: 0,
    target: null,
    lastTarget: null,
    missCount: {},
    records: [],
    lastTake: null,
    micRequired: false,
    replaying: false,
    endedEarly: false,
  };
}

/**
 * PRD B23: avoid repeating the previous target (when ≥2 options) and weight each
 * note by 1 + min(3, missCount).
 */
export function pickTarget(
  targets: readonly number[],
  lastTarget: number | null,
  missCount: Record<number, number>,
  rng: () => number,
): number {
  const pool = targets.length >= 2 ? targets.filter((t) => t !== lastTarget) : [...targets];
  const weights = pool.map((t) => 1 + Math.min(3, missCount[t] ?? 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  let x = rng() * sum;
  for (let i = 0; i < pool.length; i++) {
    x -= weights[i];
    if (x < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function beginRound(s: MatchState, cfg: MatchConfig, rng: () => number, index: number): MatchState {
  const target = pickTarget(cfg.targets, s.lastTarget, s.missCount, rng);
  return {
    ...s,
    phase: "playing",
    index,
    target,
    lastTarget: target,
    lastTake: null,
    micRequired: false,
    replaying: false,
  };
}

function startTest(s: MatchState, cfg: MatchConfig, rng: () => number): MatchState {
  const total = normalizeRounds(s.roundsSetting, cfg);
  const fresh: MatchState = {
    ...initialMatchState(cfg),
    roundsSetting: total,
    total,
  };
  return beginRound(fresh, cfg, rng, 0);
}

export function matchReducer(
  s: MatchState,
  e: MatchEvent,
  rng: () => number = Math.random,
  cfg: MatchConfig = DEFAULT_MATCH_CONFIG,
): MatchState {
  switch (e.type) {
    case "SET_ROUNDS":
      if (s.phase !== "form" && s.phase !== "done") return s;
      return { ...s, roundsSetting: normalizeRounds(e.value, cfg) };
    case "START":
      if (s.phase !== "form" && s.phase !== "done") return s;
      return startTest(s, cfg, rng);
    case "PLAY_DONE":
      return s.phase === "playing" ? { ...s, phase: "awaiting", replaying: false } : s;
    case "REPLAY":
      if (s.phase === "awaiting" || s.phase === "playing") return { ...s, replaying: true };
      return s;
    case "REPLAY_DONE":
      return { ...s, replaying: false };
    case "MIC_UNAVAILABLE":
      // T5: stay in T2, keep Record, do not advance.
      if (s.phase === "awaiting" || s.phase === "recording") return { ...s, phase: "awaiting", micRequired: true };
      return s;
    case "RECORD_STARTED":
      if (s.phase !== "awaiting") return s;
      return { ...s, phase: "recording", micRequired: false, lastTake: null };
    case "STOP_RECORD": {
      if (s.phase !== "recording" || s.target == null) return s;
      const result = judgeTake(e.pitchesHz, midiToFreq(s.target), cfg.inTuneCents);
      if (result.kind === "no-pitch" && cfg.noPitchPolicy === "retry") {
        // D8 option B: do not consume the round; ask again.
        return { ...s, phase: "awaiting", lastTake: result };
      }
      const missCount = { ...s.missCount };
      if (result.kind !== "in-tune") missCount[s.target] = (missCount[s.target] ?? 0) + 1;
      return {
        ...s,
        phase: "feedback",
        lastTake: result,
        missCount,
        records: [...s.records, { target: s.target, result }],
      };
    }
    case "FEEDBACK_DONE": {
      if (s.phase !== "feedback") return s;
      const next = s.index + 1;
      if (next >= s.total) return { ...s, phase: "done", endedEarly: false };
      return beginRound(s, cfg, rng, next);
    }
    case "END":
      if (s.phase === "form" || s.phase === "done") return s;
      // AC-T6-1: only judged rounds count.
      return { ...s, phase: "done", endedEarly: true, replaying: false, micRequired: false };
    case "START_OVER":
    case "CHANGE_SETTINGS":
      return { ...initialMatchState(cfg), roundsSetting: s.roundsSetting, total: s.roundsSetting };
    case "SAME_AGAIN":
      if (s.phase !== "done") return s;
      return startTest({ ...s, roundsSetting: s.total }, cfg, rng);
    default:
      return s;
  }
}

export function summary(s: MatchState): { inTune: number; judged: number } {
  return { inTune: s.records.filter((r) => r.result.kind === "in-tune").length, judged: s.records.length };
}
