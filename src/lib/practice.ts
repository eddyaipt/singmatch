/**
 * Pure Live practice (PRD "Practice") state machine, PRD §5:
 * P0 idle → P1 requesting → P2 listening(no pitch) ⇄ P3 live ⇄ P4 held, P5 silence hint,
 * P6 stopped, PE error banner.
 */
import { DETECTION, UI } from "./config.ts";

export type PracticePhase = "idle" | "requesting" | "listening" | "live" | "held" | "stopped";

export type MicErrorKind =
  | "denied" // P-E1
  | "no-getusermedia" // P-E2
  | "no-audiocontext" // P-E3
  | "no-device" // P-E4
  | "failed" // P-E5 (busy / other)
  | "insecure" // 剑主 addition (TC-11)
  | "device-lost"; // 剑主 addition: track ended while listening

export type SilenceKind = "quiet" | "unclear";

export interface Frame {
  t: number; // ms
  rms: number;
  freq: number;
  clarity: number;
}

export interface PracticeState {
  phase: PracticePhase;
  error: MicErrorKind | null;
  /** True once getUserMedia has been pending longer than UI.micPromptHungMs. */
  promptHung: boolean;
  /** Last valid reading (kept in held / stopped). */
  last: { freq: number; t: number } | null;
  /** Time of the last valid pitch, or when listening started. */
  lastPitchAt: number;
  listeningSince: number;
  /** Counts since the last valid pitch, used to tell "quiet" from "unclear". */
  loudUnclear: number;
  quietFrames: number;
  silenceHint: SilenceKind | null;
  audioSuspended: boolean;
}

export type PracticeEvent =
  | { type: "REQUEST" }
  | { type: "PROMPT_HUNG" }
  | { type: "GRANTED"; t: number }
  | { type: "FAILED"; error: MicErrorKind }
  | { type: "FRAME"; frame: Frame }
  | { type: "STOP" }
  | { type: "AUDIO_SUSPENDED"; value: boolean }
  | { type: "DISMISS_ERROR" };

export function initialPracticeState(): PracticeState {
  return {
    phase: "idle",
    error: null,
    promptHung: false,
    last: null,
    lastPitchAt: 0,
    listeningSince: 0,
    loudUnclear: 0,
    quietFrames: 0,
    silenceHint: null,
    audioSuspended: false,
  };
}

export function isValidPitch(f: Pick<Frame, "rms" | "freq" | "clarity">, d = DETECTION): boolean {
  return (
    f.rms >= d.minRms && f.clarity >= d.minClarity && f.freq >= d.minHz && f.freq <= d.maxHz && Number.isFinite(f.freq)
  );
}

export function isListeningPhase(p: PracticePhase): boolean {
  return p === "listening" || p === "live" || p === "held";
}

export function practiceReducer(s: PracticeState, e: PracticeEvent, silenceMs: number = UI.silenceHintMs): PracticeState {
  switch (e.type) {
    case "REQUEST":
      if (s.phase === "requesting" || isListeningPhase(s.phase)) return s; // AC-P1-1
      return { ...s, phase: "requesting", promptHung: false };
    case "PROMPT_HUNG":
      return s.phase === "requesting" ? { ...s, promptHung: true } : s;
    case "GRANTED":
      if (s.phase !== "requesting") return s;
      return {
        ...s,
        phase: "listening",
        error: null,
        promptHung: false,
        listeningSince: e.t,
        lastPitchAt: e.t,
        loudUnclear: 0,
        quietFrames: 0,
        silenceHint: null,
        last: null,
      };
    case "FAILED":
      // Banner on top of the card; button stays usable (AC-PE-1).
      return {
        ...s,
        phase: s.last ? "stopped" : "idle",
        error: e.error,
        promptHung: false,
        silenceHint: null,
      };
    case "FRAME": {
      if (!isListeningPhase(s.phase)) return s;
      const f = e.frame;
      if (isValidPitch(f)) {
        return {
          ...s,
          phase: "live",
          last: { freq: f.freq, t: f.t },
          lastPitchAt: f.t,
          loudUnclear: 0,
          quietFrames: 0,
          silenceHint: null,
        };
      }
      const loud = f.rms >= DETECTION.minRms;
      const loudUnclear = s.loudUnclear + (loud ? 1 : 0);
      const quietFrames = s.quietFrames + (loud ? 0 : 1);
      const phase: PracticePhase = s.last ? "held" : "listening";
      let silenceHint = s.silenceHint;
      if (f.t - s.lastPitchAt >= silenceMs) {
        silenceHint = loudUnclear > quietFrames ? "unclear" : "quiet";
      }
      return { ...s, phase, loudUnclear, quietFrames, silenceHint };
    }
    case "STOP":
      if (!isListeningPhase(s.phase) && s.phase !== "requesting") return s;
      return {
        ...s,
        phase: s.phase === "requesting" && !s.last ? "idle" : "stopped",
        silenceHint: null,
        promptHung: false,
      };
    case "AUDIO_SUSPENDED":
      return { ...s, audioSuspended: e.value };
    case "DISMISS_ERROR":
      return { ...s, error: null };
    default:
      return s;
  }
}
