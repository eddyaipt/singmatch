/**
 * Shared listening-quiz UI for the note-name check and interval practice.
 * The home keyboard is not used: its labels would announce pitch names during playback.
 * No microphone.
 */
import { startGraph, planInterval, planNoise, planSine, type PlayingGraph } from "../audio/quizTone.ts";
import { audioContextCtor } from "../audio/mic.ts";
import { intervalById, intervalSet, type IntervalSetId } from "../lib/listening/intervals.ts";
import {
  CHECK_COUNT,
  makeIntervalQuestions,
  makeNoteQuestions,
  NOTE_COUNT,
  TRAINING_CAP,
  type Question,
} from "../lib/listening/questions.ts";
import { initialQuiz, METHOD_VERSION, quizReducer, tally, targetOf, type IntervalMode, type QuizKind, type QuizState } from "../lib/listening/quiz.ts";
import { NOTE_CHOICES } from "../strings/listeningPages.ts";
import { track } from "../lib/track.ts";
import { h, show } from "./dom.ts";

type ReferenceReport = "unstated" | "outside" | "none" | "unsure";

export function mountListening(root: HTMLElement, kind: QuizKind): void {
  let mode: IntervalMode = kind === "intervals" ? "training" : "check";
  let setId: IntervalSetId = "small";
  let state: QuizState = initialQuiz(kind, mode);
  let ctx: AudioContext | null = null;
  let graph: PlayingGraph | null = null;
  let playTimer = 0;
  let reference: ReferenceReport = "unstated";
  let deviceEvents = false;
  const live = h("p", { class: "quiz-live", role: "status", "aria-live": "polite" });

  const volumeBtn = h("button", { type: "button", class: "btn", text: "Check volume" });
  const startBtn = h("button", { type: "button", class: "btn btn-primary", text: kind === "notes" ? "Start listening test" : "Start interval practice" });
  const setSmall = h("input", { type: "radio", name: "interval-set", id: "set-small", value: "small" });
  const setWide = h("input", { type: "radio", name: "interval-set", id: "set-wide", value: "expanded" });
  setSmall.checked = true;
  const modeTrain = h("input", { type: "radio", name: "interval-mode", id: "mode-train", value: "training" });
  const modeCheck = h("input", { type: "radio", name: "interval-mode", id: "mode-check", value: "check" });
  modeTrain.checked = true;
  const setup = h(
    "fieldset",
    { class: "quiz-setup" },
    h("legend", { text: "Interval setup" }),
    h("div", { class: "quiz-choice-row" }, modeTrain, h("label", { for: "mode-train", text: "Training, with feedback" }), modeCheck, h("label", { for: "mode-check", text: "Check, answers at the end" })),
    h("div", { class: "quiz-choice-row" }, setSmall, h("label", { for: "set-small", text: "Small set: minor third, perfect fourth, perfect fifth" }), setWide, h("label", { for: "set-wide", text: "Wider set: also major second, major third, octave" })),
  );

  const playBtn = h("button", { type: "button", class: "btn btn-primary", text: kind === "notes" ? "Play note" : "Play two notes" });
  const replayBtn = h("button", { type: "button", class: "btn", text: "Replay" });
  const submitBtn = h("button", { type: "button", class: "btn btn-primary", text: kind === "notes" ? "Submit note name" : "Submit interval" });
  const skipBtn = h("button", { type: "button", class: "btn", text: "Skip this question" });
  const nextBtn = h("button", { type: "button", class: "btn", text: "Next" });
  const endBtn = h("button", { type: "button", class: "btn", text: "End practice" });
  const stopBtn = h("button", { type: "button", class: "btn", text: "Stop" });
  const choices = h("div", { class: "quiz-choices", role: "radiogroup", "aria-label": kind === "notes" ? "Note names" : "Interval names" });
  const progress = h("p", { class: "progress" });
  const run = h("div", { class: "quiz-run", hidden: true }, progress, live, h("div", { class: "actions" }, playBtn, replayBtn, submitBtn, skipBtn, nextBtn, endBtn, stopBtn), choices);

  const review = h("div", { class: "quiz-review", hidden: true });
  const invalid = h("div", { class: "quiz-invalid", hidden: true });
  const resetAsk = h("div", { class: "quiz-confirm", hidden: true });
  const resetBtn = h("button", { type: "button", class: "btn", text: "Reset" });
  const againBtn = h("button", { type: "button", class: "btn btn-primary", text: "Start again" });

  const intro = h(
    "div",
    { class: "quiz-intro" },
    h("p", {
      text: "Use a comfortable volume. Stop if the sound is unpleasant. Nothing plays until you press a button.",
    }),
    kind === "intervals" ? setup : null,
    h("div", { class: "actions" }, volumeBtn, startBtn),
  );
  root.replaceChildren(h("div", { class: "card quiz-card" }, intro, run, review, invalid, resetAsk, h("div", { class: "actions" }, resetBtn, againBtn)));

  function stopSound(): void {
    window.clearTimeout(playTimer);
    graph?.stop();
    graph = null;
  }

  async function ensureCtx(): Promise<AudioContext | null> {
    const Ctor = audioContextCtor();
    if (!Ctor) return null;
    if (!ctx || ctx.state === "closed") {
      ctx = new Ctor();
      ctx.addEventListener("statechange", () => {
        const audioState = ctx?.state as string | undefined;
        if ((audioState === "suspended" || audioState === "interrupted") && inRound(state)) {
          stopSound();
          dispatch({ type: "INTERRUPT", session: state.session });
        }
      });
    }
    if (ctx.state !== "running") {
      try {
        await ctx.resume();
      } catch {
        return null;
      }
    }
    return ctx.state === "running" ? ctx : null;
  }

  function inRound(s: QuizState): boolean {
    return s.phase === "ready" || s.phase === "playing" || s.phase === "awaiting" || s.phase === "locked" || s.phase === "feedback";
  }

  function dispatch(event: Parameters<typeof quizReducer>[1]): void {
    const before = state.phase;
    state = quizReducer(state, event);
    if (event.type === "INTERRUPT" || event.type === "RESET" || event.type === "END_PRACTICE") stopSound();
    render();
    if (state.phase === "review" && before !== "review") {
      track("task_complete", { tool: kind, mode });
      review.focus();
    }
  }

  function questionsFor(seed: number): Question[] {
    if (kind === "notes") return makeNoteQuestions(seed);
    const count = mode === "check" ? CHECK_COUNT : TRAINING_CAP;
    return makeIntervalQuestions(seed, setId, count);
  }

  async function playCurrent(seedSession: number): Promise<void> {
    const audio = await ensureCtx();
    const token = state.playToken;
    const session = state.session;
    if (!audio || session !== seedSession) {
      dispatch({ type: "INTERRUPT", session: state.session });
      return;
    }
    stopSound();
    const q = state.questions[state.index];
    if (!q) return;
    const plans = q.kind === "note" ? [planSine(q.midi, audio.currentTime + 0.02)] : planInterval(q.root, q.semitones, audio.currentTime + 0.02);
    graph = startGraph(audio, plans);
    const wait = Math.max(0, (graph.endAt - audio.currentTime) * 1000 + 40);
    playTimer = window.setTimeout(() => {
      graph = null;
      if (state.session !== session || state.playToken !== token) return;
      dispatch({ type: "PLAY_DONE", session, playToken: token });
    }, wait);
  }

  function choiceButtons(): void {
    choices.replaceChildren();
    const q = state.questions[state.index];
    const options = kind === "notes" ? NOTE_CHOICES : intervalSet(setId).map((item) => ({ id: item.id, label: `${item.name} (${item.semitones} semitones)` }));
    for (const option of options) {
      const pressed = state.pending === option.id;
      const btn = h("button", { type: "button", class: "btn quiz-option", role: "radio", "aria-checked": String(pressed), text: option.label });
      if (pressed) btn.setAttribute("aria-checked", "true");
      btn.addEventListener("click", () => dispatch({ type: "CHOOSE", session: state.session, choice: option.id }));
      choices.append(btn);
    }
    const revealed = state.phase === "feedback" || state.phase === "review";
    if (revealed && q && state.phase === "feedback") {
      const name = q.kind === "note" ? NOTE_CHOICES.find((c) => c.id === targetOf(q))?.label : intervalById(setId, q.intervalId)?.name;
      live.textContent = state.attempts[state.index]?.firstCorrect ? `That's the one: ${name}.` : `The first answer stays as submitted. The interval was ${name}.`;
    }
  }

  function render(): void {
    const running = inRound(state);
    show(intro, state.phase === "intro");
    show(run, running);
    show(review, state.phase === "review");
    show(invalid, state.phase === "invalid");
    show(againBtn, state.phase === "review" || state.phase === "invalid");
    if (state.phase === "review") renderReviewWithRef();
    if (state.phase === "invalid") renderInvalid();
    startBtn.textContent = kind === "notes" ? "Start listening test" : mode === "check" ? "Start a listening check" : "Start interval practice";
    const lockSetup = state.phase !== "intro";
    for (const input of [setSmall, setWide, modeTrain, modeCheck]) input.disabled = lockSetup;
    if (!running) {
      if (state.phase === "intro") live.textContent = "";
      return;
    }
    const totalLabel = kind === "intervals" && mode === "training" ? `${state.index + 1} of up to ${TRAINING_CAP}` : `${state.index + 1} of ${state.questions.length}`;
    progress.textContent = `Question ${totalLabel}`;
    show(playBtn, state.phase === "ready");
    show(replayBtn, state.phase === "awaiting" || state.phase === "feedback");
    const cap = kind === "intervals" && mode === "training" ? Infinity : 1;
    replayBtn.disabled = state.replays >= cap;
    show(submitBtn, state.phase === "awaiting");
    submitBtn.disabled = state.pending == null;
    show(skipBtn, state.phase === "awaiting");
    show(nextBtn, state.phase === "locked" || state.phase === "feedback");
    show(endBtn, kind === "intervals" && mode === "training");
    show(choices, state.phase === "awaiting" || state.phase === "feedback" || state.phase === "locked");
    if (state.phase === "playing") live.textContent = "Playing. You can answer when the sound finishes.";
    else if (state.phase === "ready") live.textContent = kind === "notes" ? "Play the note when you are ready." : "Play the two notes when you are ready.";
    else if (state.phase === "awaiting") live.textContent = kind === "notes" ? "Choose a note name." : "Choose an interval name.";
    else if (state.phase === "locked") {
      const attempt = state.attempts[state.index];
      live.textContent = attempt?.skipped ? "Skipped. It stays in the total." : "Answer saved.";
    }
    choiceButtons();
    if (state.phase === "locked") {
      for (const btn of choices.querySelectorAll("button")) btn.disabled = true;
    }
  }

  function renderReview(): void {
    const score = tally(state);
    review.replaceChildren();
    if (!score) {
      review.append(h("h2", { text: "No completed result" }));
      return;
    }
    const title = kind === "notes" ? "Listening check result" : mode === "training" ? "Practice summary" : "Check result";
    review.append(h("h2", { tabindex: "-1", text: title }));
    review.append(h("p", { class: "score", text: `${score.correct} of ${score.total} first answers correct (${score.percent}%).` }));
    review.append(h("p", { text: `${score.attempted} answered, ${score.wrong} wrong, ${score.skipped} skipped. Skipped questions stay in the total.` }));
    const setupText =
      kind === "notes"
        ? `${NOTE_COUNT} questions, one of each pitch class, synthesized sine, C4–B5, octave not scored, at most one replay. Method ${METHOD_VERSION}. Seed ${state.seed}.`
        : `${mode === "check" ? CHECK_COUNT + " check questions" : score.total + " practice " + (score.total === 1 ? "question" : "questions")}, ascending, ${setId} set, equal sine tones, roots C4–B4, nothing above B5. Method ${METHOD_VERSION}. Seed ${state.seed}.`;
    review.append(h("p", { text: setupText }));
    review.append(h("p", { text: referenceText(reference) }));
    const rows = state.attempts.map((attempt, i) => {
      const q = state.questions[i];
      const target = q ? labelFor(q) : "";
      const picked = attempt.skipped ? "Skipped" : labelForChoice(attempt.choice);
      const extra = attempt.corrections.length ? ` Later choices: ${attempt.corrections.map(labelForChoice).join(", ")}.` : "";
      return h("li", { text: `${i + 1}. ${picked}. Target: ${target}. Replays: ${attempt.replays}.${extra}` });
    });
    review.append(h("ol", { class: "quiz-recap" }, ...rows));
    review.setAttribute("tabindex", "-1");
  }

  function labelFor(q: Question): string {
    if (q.kind === "note") return NOTE_CHOICES.find((c) => c.id === String(q.pitchClass))?.label ?? "";
    return intervalById(setId, q.intervalId)?.name ?? q.intervalId;
  }

  function labelForChoice(id: string | null): string {
    if (!id) return "No choice";
    return NOTE_CHOICES.find((c) => c.id === id)?.label ?? intervalById(setId, id)?.name ?? id;
  }

  function renderInvalid(): void {
    invalid.replaceChildren(
      h("h2", { text: "This round was not scored" }),
      h("p", {
        text: "The round stopped because you pressed Stop, the page was hidden, the audio session paused, or the browser reported an audio-device change. That is not a result of 0. Device changes are only noticed when the browser sends that event, and this page cannot name the speaker or headphone route. Start again when you are ready.",
      }),
    );
  }

  volumeBtn.addEventListener("click", async () => {
    const audio = await ensureCtx();
    if (!audio) {
      live.textContent = "This browser did not start audio. Try the button again.";
      return;
    }
    stopSound();
    graph = startGraph(audio, [planNoise(audio.currentTime + 0.02)]);
  });
  startBtn.addEventListener("click", async () => {
    const audio = await ensureCtx();
    if (!audio) {
      live.textContent = "Audio did not start. No question was scored.";
      track("task_error", { tool: kind, reason: "audio_unavailable" });
      return;
    }
    state = { ...state, mode: kind === "notes" ? "check" : mode };
    const seed = (Math.floor(Math.random() * 0xffffffff) ^ Date.now()) >>> 0;
    const session = state.session;
    track("task_start", { tool: kind, mode: state.mode });
    dispatch({ type: "START", session, seed, questions: questionsFor(seed) });
  });
  playBtn.addEventListener("click", async () => {
    const session = state.session;
    dispatch({ type: "PLAY", session });
    if (state.phase === "playing") await playCurrent(session);
  });
  replayBtn.addEventListener("click", async () => {
    const session = state.session;
    dispatch({ type: "REPLAY", session });
    if (state.phase === "playing") await playCurrent(session);
  });
  submitBtn.addEventListener("click", () => dispatch({ type: "SUBMIT", session: state.session }));
  skipBtn.addEventListener("click", () => dispatch({ type: "SKIP", session: state.session }));
  nextBtn.addEventListener("click", () => {
    dispatch({ type: "NEXT", session: state.session });
    if (state.phase === "ready") playBtn.focus();
  });
  endBtn.addEventListener("click", () => dispatch({ type: "END_PRACTICE", session: state.session }));
  stopBtn.addEventListener("click", () => {
    stopSound();
    dispatch({ type: "INTERRUPT", session: state.session });
  });
  againBtn.addEventListener("click", () => {
    reference = "unstated";
    dispatch({ type: "RESET", session: state.session });
  });
  resetBtn.addEventListener("click", () => {
    show(resetAsk, true);
    resetAsk.replaceChildren(
      h("p", { text: "Reset discards this round, including any answers still on the page." }),
      h(
        "div",
        { class: "actions" },
        h("button", { type: "button", class: "btn btn-primary", id: "reset-yes", text: "Discard and reset" }),
        h("button", { type: "button", class: "btn", id: "reset-no", text: "Keep this round" }),
      ),
    );
    resetAsk.querySelector<HTMLButtonElement>("#reset-yes")?.addEventListener("click", () => {
      stopSound();
      reference = "unstated";
      show(resetAsk, false);
      dispatch({ type: "RESET", session: state.session });
    });
    resetAsk.querySelector<HTMLButtonElement>("#reset-no")?.addEventListener("click", () => show(resetAsk, false));
  });
  modeTrain.addEventListener("change", () => {
    if (modeTrain.checked && state.phase === "intro") {
      mode = "training";
      render();
    }
  });
  modeCheck.addEventListener("change", () => {
    if (modeCheck.checked && state.phase === "intro") {
      mode = "check";
      render();
    }
  });
  setSmall.addEventListener("change", () => {
    if (setSmall.checked && state.phase === "intro") setId = "small";
  });
  setWide.addEventListener("change", () => {
    if (setWide.checked && state.phase === "intro") setId = "expanded";
  });
  choices.addEventListener("keydown", (event) => {
    const buttons = [...choices.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      buttons[(index + 1 + buttons.length) % buttons.length]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      buttons[(index - 1 + buttons.length) % buttons.length]?.focus();
    }
  });

  const refs = h("fieldset", { class: "quiz-ref" });
  function mountReference(): void {
    refs.replaceChildren(h("legend", { text: "Did you use a note outside this page?" }));
    for (const [id, label] of [
      ["unstated", "Not stated"],
      ["outside", "Yes, I used something outside this page"],
      ["none", "No"],
      ["unsure", "Not sure"],
    ] as const) {
      const input = h("input", { type: "radio", name: "reference-report", id: `ref-${id}`, value: id });
      if (reference === id) input.checked = true;
      input.addEventListener("change", () => {
        reference = id;
        const node = review.querySelector(".quiz-ref-text");
        if (node) node.textContent = referenceText(reference);
      });
      refs.append(input, h("label", { for: `ref-${id}`, text: label }));
    }
  }

  function renderReviewWithRef(): void {
    renderReview();
    const paragraphs = review.querySelectorAll("p");
    paragraphs[2]?.classList.add("quiz-ref-text");
    mountReference();
    review.append(refs);
    review.querySelector("h2")?.focus();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && inRound(state)) {
      stopSound();
      dispatch({ type: "INTERRUPT", session: state.session });
      renderInvalid();
    }
  });
  window.addEventListener("pagehide", () => {
    stopSound();
    root.dataset.pagehide = "stopped";
    if (inRound(state)) dispatch({ type: "INTERRUPT", session: state.session });
  });
  if (navigator.mediaDevices?.addEventListener) {
    deviceEvents = true;
    navigator.mediaDevices.addEventListener("devicechange", () => {
      if (!inRound(state)) return;
      stopSound();
      dispatch({ type: "INTERRUPT", session: state.session });
      renderInvalid();
    });
  }
  root.dataset.deviceEvents = deviceEvents ? "available" : "unavailable";

  render();
}

function referenceText(reference: ReferenceReport): string {
  const lead = "This page did not play a reference note. It cannot tell whether you remembered one or used another instrument.";
  if (reference === "outside") return `${lead} You reported using something outside this page.`;
  if (reference === "none") return `${lead} You reported that you did not.`;
  if (reference === "unsure") return `${lead} You reported that you are not sure.`;
  return `${lead} Reference report: not stated.`;
}
