import type { Question } from "./questions.ts";

export const METHOD_VERSION = "listening-quiz-1";

export type Phase = "intro" | "ready" | "playing" | "awaiting" | "locked" | "feedback" | "review" | "invalid";

export type QuizKind = "notes" | "intervals";
export type IntervalMode = "training" | "check";

export interface Attempt {
  choice: string | null;
  skipped: boolean;
  /** First submission only. Corrections never change this. */
  firstCorrect: boolean;
  corrections: string[];
  replays: number;
}

export interface QuizState {
  kind: QuizKind;
  mode: IntervalMode;
  phase: Phase;
  session: number;
  playToken: number;
  seed: number;
  index: number;
  pending: string | null;
  /** Replays already started on the current question, before or after the first answer. */
  replays: number;
  questions: Question[];
  attempts: Attempt[];
}

export type QuizEvent =
  | { type: "START"; session: number; seed: number; questions: Question[] }
  | { type: "PLAY"; session: number }
  | { type: "PLAY_DONE"; session: number; playToken: number }
  | { type: "CHOOSE"; session: number; choice: string }
  | { type: "SUBMIT"; session: number }
  | { type: "REPLAY"; session: number }
  | { type: "SKIP"; session: number }
  | { type: "NEXT"; session: number }
  | { type: "END_PRACTICE"; session: number }
  | { type: "INTERRUPT"; session: number }
  | { type: "RESET"; session: number };

export function initialQuiz(kind: QuizKind, mode: IntervalMode = "check"): QuizState {
  return {
    kind,
    mode: kind === "notes" ? "check" : mode,
    phase: "intro",
    session: 1,
    playToken: 0,
    seed: 0,
    index: 0,
    pending: null,
    replays: 0,
    questions: [],
    attempts: [],
  };
}

export function targetOf(q: Question): string {
  return q.kind === "note" ? String(q.pitchClass) : q.intervalId;
}

function live(s: QuizState): boolean {
  return s.phase === "ready" || s.phase === "playing" || s.phase === "awaiting" || s.phase === "locked" || s.phase === "feedback";
}

function replayCap(s: QuizState): number {
  return s.kind === "intervals" && s.mode === "training" ? Number.POSITIVE_INFINITY : 1;
}

function training(s: QuizState): boolean {
  return s.kind === "intervals" && s.mode === "training";
}

function blankAttempt(): Attempt {
  return { choice: null, skipped: false, firstCorrect: false, corrections: [], replays: 0 };
}

export function quizReducer(s: QuizState, e: QuizEvent): QuizState {
  if ("session" in e && e.session !== s.session && e.type !== "START" && e.type !== "RESET") return s;
  switch (e.type) {
    case "RESET":
      return { ...initialQuiz(s.kind, s.mode), session: s.session + 1 };
    case "START":
      if (s.phase !== "intro" && s.phase !== "review" && s.phase !== "invalid") return s;
      if (e.questions.length === 0) return s;
      return {
        ...s,
        phase: "ready",
        session: e.session,
        seed: e.seed,
        questions: e.questions,
        index: 0,
        attempts: [],
        pending: null,
        replays: 0,
        playToken: 0,
      };
    case "PLAY": {
      if (e.session !== s.session) return s;
      if (s.phase === "ready") return { ...s, phase: "playing", playToken: s.playToken + 1 };
      if (s.phase === "feedback" && training(s)) {
        const attempts = s.attempts.slice();
        const attempt = attempts[s.index];
        if (attempt) attempts[s.index] = { ...attempt, replays: attempt.replays + 1 };
        return { ...s, phase: "playing", playToken: s.playToken + 1, replays: s.replays + 1, attempts };
      }
      if (s.phase === "awaiting" && s.attempts.length === s.index && s.replays < replayCap(s)) {
        return { ...s, phase: "playing", playToken: s.playToken + 1, replays: s.replays + 1 };
      }
      return s;
    }
    case "PLAY_DONE":
      if (s.phase !== "playing" || e.playToken !== s.playToken) return s;
      if (s.attempts.length === s.index + 1) return { ...s, phase: "feedback" };
      return { ...s, phase: "awaiting" };
    case "CHOOSE": {
      if (s.phase === "awaiting" && s.attempts.length === s.index) return { ...s, pending: e.choice };
      if (s.phase === "feedback" && s.kind === "intervals" && s.mode === "training") {
        const attempt = s.attempts[s.index];
        if (!attempt || attempt.choice === e.choice) return s;
        if (attempt.corrections.includes(e.choice)) return s;
        const attempts = s.attempts.slice();
        attempts[s.index] = { ...attempt, corrections: [...attempt.corrections, e.choice] };
        return { ...s, attempts };
      }
      return s;
    }
    case "SUBMIT": {
      if (s.phase !== "awaiting" || s.pending == null || s.attempts.length !== s.index) return s;
      const q = s.questions[s.index];
      if (!q) return s;
      const attempt: Attempt = {
        choice: s.pending,
        skipped: false,
        firstCorrect: s.pending === targetOf(q),
        corrections: [],
        replays: s.replays,
      };
      const attempts = [...s.attempts, attempt];
      const training = s.kind === "intervals" && s.mode === "training";
      return { ...s, attempts, pending: null, phase: training ? "feedback" : "locked" };
    }
    case "REPLAY":
      return quizReducer(s, { type: "PLAY", session: e.session });
    case "SKIP": {
      if (s.phase !== "awaiting" || s.attempts.length !== s.index) return s;
      const attempts = [...s.attempts, { ...blankAttempt(), skipped: true, replays: s.replays }];
      return { ...s, attempts, pending: null, phase: "locked" };
    }
    case "NEXT": {
      if (s.phase !== "locked" && s.phase !== "feedback") return s;
      const next = s.index + 1;
      if (next >= s.questions.length) return { ...s, phase: "review", pending: null };
      return { ...s, phase: "ready", index: next, pending: null, replays: 0 };
    }
    case "END_PRACTICE": {
      if (!(s.kind === "intervals" && s.mode === "training")) return s;
      if (!live(s) && s.phase !== "intro") return s;
      if (s.attempts.length === 0) return s;
      return { ...s, phase: "review", pending: null, playToken: s.playToken + 1 };
    }
    case "INTERRUPT":
      if (!live(s)) return s;
      return { ...s, phase: "invalid", pending: null, playToken: s.playToken + 1 };
    default:
      return s;
  }
}

export interface Tally {
  correct: number;
  wrong: number;
  skipped: number;
  attempted: number;
  total: number;
  /** One decimal, always. Null when there is no completed total. */
  percent: string | null;
}

export function formatPercent(correct: number, total: number): string {
  if (total <= 0) return "0.0";
  return ((Math.round((correct / total) * 1000) / 10).toFixed(1));
}

/** Complete rounds only. Training uses the number of recorded attempts, not the unused cap. */
export function tally(s: QuizState): Tally | null {
  if (s.phase !== "review") return null;
  const total = s.kind === "intervals" && s.mode === "training" ? s.attempts.length : s.questions.length;
  if (s.attempts.length !== total) return null;
  const correct = s.attempts.filter((a) => a.firstCorrect && !a.skipped).length;
  const skipped = s.attempts.filter((a) => a.skipped).length;
  const attempted = s.attempts.filter((a) => !a.skipped).length;
  return { correct, wrong: attempted - correct, skipped, attempted, total, percent: formatPercent(correct, total) };
}
