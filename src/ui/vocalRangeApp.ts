/**
 * Browser Vocal Range Test UI: two-step guided lowest/highest note capture using the
 * existing strict microphone pipeline and pitchy detector, plus reference piano tones.
 */
import { createDetector, type Detector } from "../audio/detect.ts";
import { audioContextCtor, openMic, preflight, stopStream } from "../audio/mic.ts";
import { playKeyTone, type Playing } from "../audio/tone.ts";
import { DETECTION } from "../lib/config.ts";
import { formatHz } from "../lib/notes.ts";
import { track } from "../lib/track.ts";
import {
  acceptVocalFrame,
  classifyVoiceTypes,
  formatRangeSpan,
  initialVocalRange,
  VOICE_TYPE_REFERENCES,
  type VocalRangeState,
  type VocalRangeStep,
} from "../lib/vocalRange.ts";

function must<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
}

function micErrorText(code: string): string {
  switch (code) {
    case "denied":
      return "Microphone permission was denied. Allow access in browser settings, then start again.";
    case "no-device":
      return "No microphone was found on this device.";
    case "busy":
      return "The microphone is in use by another app or tab.";
    case "insecure":
      return "Microphone access requires HTTPS or localhost.";
    case "unsupported":
    case "no-audiocontext":
      return "This browser cannot open the microphone or Web Audio for live pitch detection.";
    default:
      return "Microphone setup failed. Check your input device and try again.";
  }
}

export function mountVocalRange(root: ParentNode): void {
  const statusEl = must<HTMLElement>(root, "#vr-status");
  const errorEl = must<HTMLElement>(root, "#vr-error");
  const startBtn = must<HTMLButtonElement>(root, "#vr-start");
  const nextBtn = must<HTMLButtonElement>(root, "#vr-next");
  const finishBtn = must<HTMLButtonElement>(root, "#vr-finish");
  const resetBtn = must<HTMLButtonElement>(root, "#vr-reset");
  const currentEl = must<HTMLElement>(root, "#vr-current");
  const lowEl = must<HTMLElement>(root, "#vr-low");
  const highEl = must<HTMLElement>(root, "#vr-high");
  const resultBox = must<HTMLElement>(root, "#vr-result");
  const spanEl = must<HTMLElement>(root, "#vr-span");
  const voiceEl = must<HTMLElement>(root, "#vr-voice");
  const refButtons = [...root.querySelectorAll<HTMLButtonElement>("[data-vr-tone]")];

  let state: VocalRangeState = initialVocalRange();
  let ctx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  let detector: Detector | null = null;
  let raf = 0;
  let requestToken = 0;
  let playingTone: Playing | null = null;
  let completedThisRun = false;

  async function ensureCtx(): Promise<AudioContext | null> {
    const Ctor = audioContextCtor();
    if (!Ctor) return null;
    if (!ctx || ctx.state === "closed") ctx = new Ctor();
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return null;
      }
    }
    return ctx.state === "running" ? ctx : null;
  }

  function stopMic(): void {
    cancelAnimationFrame(raf);
    raf = 0;
    detector?.dispose();
    detector = null;
    stopStream(stream);
    stream = null;
  }

  function showError(msg: string | null): void {
    errorEl.hidden = !msg;
    errorEl.textContent = msg ?? "";
  }

  function formatSample(sample: VocalRangeState["lowest"]): string {
    return sample ? `${sample.note} · ${formatHz(sample.freq)} Hz` : "—";
  }

  function paint(): void {
    currentEl.textContent = formatSample(state.current);
    lowEl.textContent = formatSample(state.lowest);
    highEl.textContent = formatSample(state.highest);

    const listening = state.step === "low" || state.step === "high";
    startBtn.textContent = listening
      ? state.step === "low"
        ? "Listening for lowest note…"
        : "Listening for highest note…"
      : "Start Vocal Range Test";
    startBtn.disabled = listening;

    nextBtn.hidden = !listening;
    if (state.step === "low") {
      nextBtn.textContent = "Next: find highest note";
      nextBtn.disabled = !state.lowest;
    } else if (state.step === "high") {
      nextBtn.textContent = "Back: retest lowest note";
      nextBtn.disabled = false;
    }

    finishBtn.hidden = !listening;
    finishBtn.disabled = !(state.lowest && state.highest);
    resetBtn.disabled = state.step === "idle" && !state.lowest && !state.highest;

    if (state.step === "idle") {
      statusEl.textContent = "Press Start Vocal Range Test to find your lowest comfortable note first, then your highest.";
    } else if (state.step === "low") {
      statusEl.textContent = state.lowest
        ? `Lowest steady note captured: ${state.lowest.note}. Sing lower if you can, or press Next: find highest note.`
        : "Step 1 of 2: Sing comfortably down the scale on an open 'ah' sound until your lowest steady note is captured.";
    } else if (state.step === "high") {
      statusEl.textContent = state.highest
        ? `Highest steady note captured: ${state.highest.note}. Keep singing higher if comfortable, or press Finish & see range.`
        : "Step 2 of 2: Glide or sing upward comfortably until your highest steady note is captured.";
    } else if (state.step === "done") {
      statusEl.textContent = "Vocal range measurement complete. Press Start Vocal Range Test or Reset to test again.";
    }

    if (state.step === "done" && state.lowest && state.highest) {
      const low = state.lowest.midi <= state.highest.midi ? state.lowest : state.highest;
      const high = state.lowest.midi <= state.highest.midi ? state.highest : state.lowest;
      const span = formatRangeSpan(low.midi, high.midi);
      const matches = classifyVoiceTypes(low.midi, high.midi);
      const matchText = matches.map((m) => `${m.label} (${m.rangeText})`).join(" or ");
      resultBox.hidden = false;
      spanEl.textContent = `${low.note} – ${high.note} · ${span.label}`;
      voiceEl.textContent = `Closest standard choral reference ranges: ${matchText}.`;
    } else {
      resultBox.hidden = true;
      spanEl.textContent = "";
      voiceEl.textContent = "";
    }
  }

  function tick(): void {
    if (!detector || (state.step !== "low" && state.step !== "high")) return;
    const raw = detector.read();
    const next = acceptVocalFrame(state, raw);
    if (
      next.current !== state.current ||
      next.lowest !== state.lowest ||
      next.highest !== state.highest
    ) {
      state = next;
      paint();
    }
    raf = requestAnimationFrame(tick);
  }

  async function beginStep(step: VocalRangeStep): Promise<void> {
    showError(null);
    const pre = preflight();
    track("mic_request", { source: "vocal-range" });
    if (pre) {
      showError(micErrorText(pre));
      track("mic_result", { result: pre });
      track("task_error", { tool: "vocal-range", reason: pre });
      return;
    }

    const audio = await ensureCtx();
    if (!audio) {
      showError(micErrorText("no-audiocontext"));
      track("task_error", { tool: "vocal-range", reason: "no_audiocontext" });
      return;
    }

    if (!stream) {
      statusEl.textContent = "Waiting for microphone permission…";
      const token = ++requestToken;
      const opened = await openMic(() => {
        if (token === requestToken) {
          statusEl.textContent = "Still waiting for browser microphone permission…";
        }
      });
      if (token !== requestToken) {
        if (opened.ok) stopStream(opened.stream);
        return;
      }
      if (!opened.ok) {
        showError(micErrorText(opened.error));
        track("mic_result", { result: opened.error });
        track("task_error", { tool: "vocal-range", reason: opened.error });
        paint();
        return;
      }
      track("mic_result", { result: "granted" });
      track("mic_constraints", { processing_off: opened.processingOff });
      stream = opened.stream;
      stream.getAudioTracks()[0]?.addEventListener("ended", () => {
        if (state.step === "low" || state.step === "high") {
          stopMic();
          state = { ...state, step: "idle", current: null, recentMidis: [], recentFreqs: [] };
          showError("Microphone disconnected.");
          track("task_error", { tool: "vocal-range", reason: "device_lost" });
          paint();
        }
      });
      detector = createDetector(audio, stream, DETECTION.visualSmoothingPractice);
    }

    completedThisRun = false;
    state = { ...state, step, current: null, recentMidis: [], recentFreqs: [] };
    track("task_start", { tool: "vocal-range", step });
    paint();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  startBtn.addEventListener("click", () => {
    state = { ...initialVocalRange(), step: "low" };
    void beginStep("low");
  });

  nextBtn.addEventListener("click", () => {
    if (state.step === "low") {
      state = { ...state, step: "high", current: null, recentMidis: [], recentFreqs: [] };
      paint();
    } else if (state.step === "high") {
      state = { ...state, step: "low", current: null, recentMidis: [], recentFreqs: [] };
      paint();
    }
  });

  finishBtn.addEventListener("click", () => {
    const low = state.lowest;
    const high = state.highest;
    if (!low || !high) return;
    stopMic();
    state = { ...state, step: "done", current: null, recentMidis: [], recentFreqs: [] };
    if (!completedThisRun) {
      completedThisRun = true;
      const span = formatRangeSpan(Math.min(low.midi, high.midi), Math.max(low.midi, high.midi));
      track("task_complete", {
        tool: "vocal-range",
        semitones: span.semitones,
        low: low.note,
        high: high.note,
      });
    }
    paint();
  });

  resetBtn.addEventListener("click", () => {
    requestToken++;
    stopMic();
    playingTone?.stop();
    playingTone = null;
    completedThisRun = false;
    showError(null);
    state = initialVocalRange();
    paint();
  });

  for (const btn of refButtons) {
    btn.addEventListener("click", async () => {
      const midi = Number(btn.dataset.vrTone);
      if (!Number.isFinite(midi)) return;
      const audio = await ensureCtx();
      if (!audio) return;
      playingTone?.stop();
      playingTone = playKeyTone(audio, midi);
    });
  }

  window.addEventListener("pagehide", () => {
    requestToken++;
    stopMic();
    playingTone?.stop();
  });

  // Expose reference table length touch so unused warning never happens if bundled separately.
  void VOICE_TYPE_REFERENCES;
  paint();
}
