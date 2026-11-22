import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { planInterval, planNoise, planSine, QUIZ_PEAK, startGraph } from "../src/audio/quizTone.ts";
import { EXPANDED_INTERVALS, SMALL_INTERVALS } from "../src/lib/listening/intervals.ts";
import { makeIntervalQuestions, makeNoteQuestions, MAX_MIDI, ROOT_HIGH, ROOT_LOW } from "../src/lib/listening/questions.ts";
import { initialQuiz, quizReducer, tally, type QuizState } from "../src/lib/listening/quiz.ts";
import { midiToFreq } from "../src/lib/notes.ts";

/** Independent of midiToFreq. Literals are the oracle; the formula below is a second check. */
const FROZEN_HZ: Record<number, number> = {
  45: 110,
  57: 220,
  60: 261.6255653005986,
  64: 329.6275569128699,
  67: 391.99543598174927,
  69: 440,
  71: 493.8833012561241,
  83: 987.7666025122483,
};

function oracleHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

function start(kind: "notes" | "intervals", mode: "training" | "check", questions: QuizState["questions"], seed = 7): QuizState {
  const s = initialQuiz(kind, mode);
  return quizReducer(s, { type: "START", session: s.session, seed, questions });
}

function playThrough(s: QuizState): QuizState {
  let next = quizReducer(s, { type: "PLAY", session: s.session });
  next = quizReducer(next, { type: "PLAY_DONE", session: next.session, playToken: next.playToken });
  return next;
}

describe("note questions", () => {
  it("uses each pitch class once inside C4–B5", () => {
    const questions = makeNoteQuestions(20261122);
    expect(questions).toHaveLength(12);
    expect(questions.map((q) => q.pitchClass).sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    for (const q of questions) {
      expect(q.midi).toBeGreaterThanOrEqual(60);
      expect(q.midi).toBeLessThanOrEqual(83);
      expect(q.midi % 12).toBe(q.pitchClass);
    }
  });
  it("is stable for a seed", () => {
    expect(makeNoteQuestions(4)).toEqual(makeNoteQuestions(4));
  });
});

describe("scoring and note-check lifecycle", () => {
  const questions = makeNoteQuestions(1);

  function answer(s: QuizState, choice: string, skip = false): QuizState {
    let next = playThrough(s);
    if (skip) return quizReducer(next, { type: "SKIP", session: next.session });
    next = quizReducer(next, { type: "CHOOSE", session: next.session, choice });
    next = quizReducer(next, { type: "SUBMIT", session: next.session });
    return next;
  }

  it("8 correct, 2 wrong and 2 skips are 8/12 = 66.7%, not 8/10", () => {
    let s = start("notes", "check", questions);
    const plan = ["right", "right", "right", "right", "right", "right", "right", "right", "wrong", "wrong", "skip", "skip"];
    for (const step of plan) {
      const target = String(questions[s.index].pitchClass);
      s = answer(s, step === "wrong" ? String((questions[s.index].pitchClass + 1) % 12) : target, step === "skip");
      if (s.phase !== "review") s = quizReducer(s, { type: "NEXT", session: s.session });
    }
    const score = tally(s);
    expect(score).toEqual({ correct: 8, wrong: 2, skipped: 2, attempted: 10, total: 12, percent: "66.7" });
    expect(score?.percent).not.toBe("80.0");
  });

  it("locks the first answer, allows one replay, and ignores a stale playback callback", () => {
    let s = start("notes", "check", questions);
    s = playThrough(s);
    s = quizReducer(s, { type: "REPLAY", session: s.session });
    expect(s.phase).toBe("playing");
    const token = s.playToken;
    const again = quizReducer(s, { type: "REPLAY", session: s.session });
    expect(again).toBe(s);
    s = quizReducer(s, { type: "PLAY_DONE", session: s.session, playToken: token });
    s = quizReducer(s, { type: "CHOOSE", session: s.session, choice: "0" });
    s = quizReducer(s, { type: "SUBMIT", session: s.session });
    const locked = quizReducer(s, { type: "SUBMIT", session: s.session });
    expect(locked.attempts).toHaveLength(1);
    expect(locked.phase).toBe("locked");
    const stale = quizReducer(locked, { type: "PLAY_DONE", session: locked.session, playToken: token });
    expect(stale.phase).toBe("locked");
  });

  it("does not score an interrupted or reset round", () => {
    let s = start("notes", "check", questions);
    s = playThrough(s);
    s = quizReducer(s, { type: "INTERRUPT", session: s.session });
    expect(s.phase).toBe("invalid");
    expect(tally(s)).toBeNull();
    const done = quizReducer(s, { type: "PLAY_DONE", session: s.session, playToken: 1 });
    expect(done.phase).toBe("invalid");
    const reset = quizReducer(s, { type: "RESET", session: s.session });
    expect(reset.phase).toBe("intro");
    expect(reset.attempts).toEqual([]);
    expect(reset.session).toBe(s.session + 1);
  });

  it("does not treat a short unfinished round as zero ability", () => {
    let s = start("notes", "check", questions);
    s = answer(s, "0");
    s = quizReducer(s, { type: "INTERRUPT", session: s.session });
    expect(tally(s)).toBeNull();
  });
});

describe("interval questions", () => {
  it("matches the equal-temperament major/minor/perfect sizes", () => {
    const expected = [
      ["M2", 2, "major second"],
      ["m3", 3, "minor third"],
      ["M3", 4, "major third"],
      ["P4", 5, "perfect fourth"],
      ["P5", 7, "perfect fifth"],
      ["P8", 12, "octave"],
    ];
    expect(EXPANDED_INTERVALS.map((item) => [item.id, item.semitones, item.name])).toEqual(expected);
    expect(SMALL_INTERVALS.map((item) => item.id)).toEqual(["m3", "P4", "P5"]);
  });

  it("keeps roots in C4–B4 and the top note at or below B5", () => {
    for (const seed of [1, 2, 99, 2026]) {
      for (const set of ["small", "expanded"] as const) {
        for (const q of makeIntervalQuestions(seed, set, 30)) {
          expect(q.root).toBeGreaterThanOrEqual(ROOT_LOW);
          expect(q.root).toBeLessThanOrEqual(ROOT_HIGH);
          expect(q.root + q.semitones).toBeLessThanOrEqual(MAX_MIDI);
        }
      }
    }
  });

  it("keeps a wrong first answer after a correction, and hides check answers until the end", () => {
    const questions = makeIntervalQuestions(3, "small", 10);
    let training = start("intervals", "training", questions);
    training = playThrough(training);
    const target = questions[0].intervalId;
    const wrong = SMALL_INTERVALS.find((item) => item.id !== target)!.id;
    training = quizReducer(training, { type: "CHOOSE", session: training.session, choice: wrong });
    training = quizReducer(training, { type: "SUBMIT", session: training.session });
    expect(training.phase).toBe("feedback");
    expect(training.attempts[0].firstCorrect).toBe(false);
    training = quizReducer(training, { type: "CHOOSE", session: training.session, choice: target });
    expect(training.attempts[0].firstCorrect).toBe(false);
    expect(training.attempts[0].corrections).toEqual([target]);
    training = quizReducer(training, { type: "END_PRACTICE", session: training.session });
    expect(tally(training)?.total).toBe(1);
    expect(tally(training)?.correct).toBe(0);

    let check = start("intervals", "check", questions);
    check = playThrough(check);
    check = quizReducer(check, { type: "CHOOSE", session: check.session, choice: wrong });
    check = quizReducer(check, { type: "SUBMIT", session: check.session });
    expect(check.phase).toBe("locked");
    expect(quizReducer(check, { type: "CHOOSE", session: check.session, choice: target }).attempts[0].corrections).toEqual([]);
    check = quizReducer(check, { type: "REPLAY", session: check.session });
    expect(check.phase).toBe("locked");
  });

  it("counts a check skip in the denominator", () => {
    const questions = makeIntervalQuestions(8, "small", 2);
    let s = start("intervals", "check", questions);
    s = playThrough(s);
    s = quizReducer(s, { type: "SKIP", session: s.session });
    s = quizReducer(s, { type: "NEXT", session: s.session });
    s = playThrough(s);
    s = quizReducer(s, { type: "CHOOSE", session: s.session, choice: questions[1].intervalId });
    s = quizReducer(s, { type: "SUBMIT", session: s.session });
    s = quizReducer(s, { type: "NEXT", session: s.session });
    expect(tally(s)).toMatchObject({ correct: 1, skipped: 1, total: 2, percent: "50.0" });
  });
});

describe("quiz tones", () => {
  it("matches the frozen Hz table and not a second call as the only oracle", () => {
    for (const [midi, hz] of Object.entries(FROZEN_HZ)) {
      const planned = planSine(Number(midi), 0).hz;
      expect(planned).toBeCloseTo(hz, 6);
      expect(planned).toBeCloseTo(oracleHz(Number(midi)), 8);
      expect(midiToFreq(Number(midi))).toBeCloseTo(hz, 6);
    }
  });

  it("gives both interval notes the same peak and length, with a ratio of 2^(semitones/12)", () => {
    const [a, b] = planInterval(60, 7, 1);
    expect(a.peak).toBe(QUIZ_PEAK);
    expect(b.peak).toBe(a.peak);
    expect(b.endAt - b.startAt).toBeCloseTo(a.endAt - a.startAt, 8);
    expect(b.hz! / a.hz!).toBeCloseTo(2 ** (7 / 12), 8);
    expect(planNoise(0).hz).toBeNull();
    expect(planNoise(0).kind).toBe("noise");
  });

  it("schedules a sine and cancels it without a microphone", () => {
    const oscs: { frequency: { value: number }; stopped: boolean; type: string }[] = [];
    const fake = {
      sampleRate: 48000,
      currentTime: 0,
      destination: {},
      createGain: () => ({
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        disconnect() {},
      }),
      createOscillator: () => {
        const osc = { frequency: { value: 0 }, type: "", stopped: false, connect() {}, start() {}, stop() { osc.stopped = true; } };
        oscs.push(osc);
        return osc;
      },
      createBuffer: () => ({ getChannelData: () => new Float32Array(8) }),
      createBufferSource: () => ({ buffer: null as unknown, connect() {}, start() {}, stop() {} }),
    };
    const graph = startGraph(fake as unknown as AudioContext, [planSine(69, 0)]);
    expect(oscs[0].frequency.value).toBe(440);
    expect(oscs[0].type).toBe("sine");
    graph.stop();
    expect(oscs[0].stopped).toBe(true);
    const noise = startGraph(fake as unknown as AudioContext, [planNoise(0)]);
    expect(oscs).toHaveLength(1);
    noise.stop();
  });
});

describe("listening sources do not request a microphone", () => {
  it("has no getUserMedia, MediaRecorder, or storage in the listening modules", () => {
    const root = path.resolve(__dirname, "../src");
    const files = ["listeningMain.ts", "ui/listeningApp.ts", "audio/quizTone.ts", "lib/listening/quiz.ts", "lib/listening/questions.ts", "strings/listeningPages.ts"];
    const banned = /getUserMedia|MediaRecorder|localStorage|sessionStorage|document\.cookie|XMLHttpRequest|sendBeacon|fetch\(/;
    for (const file of files) expect(banned.test(fs.readFileSync(path.join(root, file), "utf8")), file).toBe(false);
  });
});
