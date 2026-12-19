/**
 * SingMatch tool UI: Live practice (PRD §5) and Match test (PRD §6).
 * Pure client-side. Audio never leaves the page: no fetch/XHR/WebSocket/beacon, no MediaRecorder.
 */
import { DETECTION, MATCH, UI } from "../lib/config.ts";
import { median } from "../lib/judge.ts";
import {
  initialMatchState,
  matchReducer,
  summary,
  type MatchEvent,
  type MatchState,
} from "../lib/matchTest.ts";
import {
  formatCentsMeter,
  formatCentsSummary,
  formatHz,
  namesFromCsv,
  nearestNote,
  noteLabel,
  type Notation,
  type NoteNames,
} from "../lib/notes.ts";
import {
  initialPracticeState,
  isListeningPhase,
  isValidPitch,
  practiceReducer,
  type MicErrorKind,
  type PracticeEvent,
  type PracticeState,
} from "../lib/practice.ts";
import { track } from "../lib/track.ts";
import { fmt, getStrings, type Strings } from "../strings/index.ts";
import { createDetector, type Detector } from "../audio/detect.ts";
import { audioContextCtor, openMic, preflight, stopStream } from "../audio/mic.ts";
import { playKeyTone, playTargetTone, type Playing } from "../audio/tone.ts";
import { h, show } from "./dom.ts";
import { KeyboardView } from "./keyboard.ts";
import { PitchLine } from "./pitchLine.ts";

type Tab = "practice" | "test";
type View = "keyboard" | "line";

export function mountApp(root: HTMLElement, locale: string): void {
  const t: Strings = getStrings(locale);
  const names: NoteNames = namesFromCsv(t["notes.letterNames"], t["notes.fixedDoNames"], t["notes.sharpSign"], t["notes.letterSharpNames"]);
  const isNarrowTouch = () => window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= UI.narrowKeyboardMaxPx;

  // ---------- state ----------
  let tab: Tab = location.hash === "#match-test" ? "test" : "practice";
  let view: View = "keyboard";
  let notation: Notation = "letter"; // scientific default in every locale (总管 N2–N4)
  let ps: PracticeState = initialPracticeState();
  let ms: MatchState = initialMatchState();
  let ctx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  let detector: Detector | null = null;
  let raf = 0;
  let requestToken = 0;
  let headphonesShown = false;
  let lineSkeletonDone = false;
  let firstPitchLogged = false;
  let grantedAt = 0;
  let pitchedFrames = 0;
  let totalFrames = 0;
  const recent: number[] = [];
  // test-side
  let testStream: MediaStream | null = null;
  let testDetector: Detector | null = null;
  let testRaf = 0;
  let take: number[] = [];
  let playing: Playing | null = null;
  let session = 0;
  let feedbackTimer = 0;
  let toneOut: GainNode | null = null;
  let toneAnalyser: AnalyserNode | null = null;
  let vizRaf = 0;

  // ---------- DOM ----------
  const banner = h("div", { class: "banner", role: "alert", hidden: true });
  const bannerText = h("span");
  const bannerLink = h("a", { href: "#allow-mic", text: t["error.blockedHelpLink"] });
  banner.append(bannerText, " ", bannerLink);
  const suspendedBtn = h("button", { type: "button", class: "notice-btn", hidden: true, text: t.audioSuspended });

  const tabPractice = h("button", { type: "button", role: "tab", id: "tab-practice", "aria-controls": "panel-practice", text: t["tabs.practice"] });
  const tabTest = h("button", { type: "button", role: "tab", id: "tab-test", "aria-controls": "panel-test", text: t["tabs.test"] });
  const tabs = h("div", { class: "tabs", role: "tablist" }, tabPractice, tabTest);

  // Practice panel
  const noteEl = h("div", { class: "ro-note", "aria-live": "off", text: t["gauge.notePlaceholder"] });
  const hzEl = h("div", { class: "ro-hz" });
  const centsEl = h("div", { class: "ro-cents", text: t["gauge.centsZero"] });
  const METER_SPAN = 50; // visual scale in cents (full width = ±50); judging still uses MATCH.inTuneCents
  const zone = h("div", { class: "meter-zone" });
  zone.style.left = `${50 - MATCH.inTuneCents}%`;
  zone.style.width = `${MATCH.inTuneCents * 2}%`;
  const ticks = h("div", { class: "meter-ticks" });
  for (const c of [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50]) {
    const major = c === 0 || Math.abs(c) === 30 || Math.abs(c) === 50;
    const tick = h("span", { class: major ? "meter-tick is-major" : "meter-tick" });
    tick.style.left = `${50 + c}%`;
    ticks.append(tick);
  }
  const labels = h("div", { class: "meter-labels" });
  for (const [c, text] of [[-50, "−50"], [-30, "−30"], [0, "0"], [30, "+30"], [50, "+50"]] as const) {
    const lab = h("span", { class: "meter-label", text });
    lab.style.left = `${50 + c}%`;
    labels.append(lab);
  }
  const marker = h("div", { class: "meter-marker" }, h("div", { class: "meter-needle" }));
  const meter = h(
    "div",
    { class: "meter", "aria-hidden": "true" },
    h("div", { class: "meter-track" }, zone, ticks, h("div", { class: "meter-mid" })),
    marker,
    labels,
  );
  const statusEl = h("p", { class: "ro-status", role: "status", text: t["gauge.ready"] });
  const readout = h("div", { class: "readout" }, h("div", { class: "ro-main" }, noteEl, h("div", { class: "ro-side" }, hzEl, centsEl)), meter, statusEl);
  const mainBtn = h("button", { type: "button", class: "btn btn-primary", text: t["mic.start"] });
  const hungEl = h("p", { class: "hint", hidden: true });
  const hungText = h("span", { text: t.promptHung });
  const hungCancel = h("button", { type: "button", class: "linkish", text: t.promptCancel });
  hungEl.append(hungText, " ", hungCancel);
  const summaryEl = h("p", { class: "ro-summary", hidden: true });
  const silenceEl = h("p", { class: "hint hint-warn", role: "status", hidden: true });
  const phonesEl = h("p", { class: "hint", hidden: true, text: t["mobile.headphones"] });

  const notationSel = h(
    "select",
    { id: "notation" },
    h("option", { value: "letter", text: t["notation.letter"] }),
    h("option", { value: "fixed-do", text: t["notation.fixedDo"] }),
  );
  const notationCtl = h("div", { class: "ctl" }, h("label", { for: "notation", text: t["notation.label"] }), notationSel);
  const viewKb = h("button", { type: "button", class: "seg", "aria-pressed": "true", text: t["view.keyboard"] });
  const viewLine = h("button", { type: "button", class: "seg", "aria-pressed": "false", text: t["view.line"] });
  const viewCtl = h("div", { class: "ctl" }, h("span", { class: "ctl-label", text: t.viewLabel }), h("div", { class: "segs", role: "group", "aria-label": t.viewLabel }, viewKb, viewLine));
  const controls = h("div", { class: "controls" }, notationCtl, viewCtl);

  const kb = new KeyboardView(t.keyboardLabel, (m) => previewKey(m), names, t["keyboard.keyAria"]);
  const kbHint = h("p", { class: "hint", text: t["keyboard.hint"] });
  const kbMicNote = h("p", { class: "hint", hidden: true, text: t["keyboard.micHint"] });
  const kbView = h("div", { class: "view-kb" }, kbHint, kb.el, kbMicNote);

  const line = new PitchLine(t.pitchLineLabel, t["line.axisSeconds"]);
  line.names = names;
  const lineSkeleton = h("div", { class: "skeleton", hidden: true, "aria-hidden": "true" });
  const lineEmpty = h("p", { class: "line-empty", text: t["line.empty"] });
  const lineView = h("div", { class: "view-line", hidden: true }, lineSkeleton, line.canvas, lineEmpty);

  const practicePanel = h(
    "div",
    { class: "panel", role: "tabpanel", id: "panel-practice", "aria-labelledby": "tab-practice" },
    readout,
    h("div", { class: "actions" }, mainBtn),
    hungEl,
    summaryEl,
    silenceEl,
    phonesEl,
    controls,
    kbView,
    lineView,
  );

  // Test panel
  const roundsInput = h("input", { id: "rounds", type: "number", min: String(MATCH.minRounds), step: "1", inputmode: "numeric", value: String(ms.roundsSetting) });
  if (MATCH.maxRounds != null) roundsInput.max = String(MATCH.maxRounds);
  const roundsCtl = h("div", { class: "ctl ctl-rounds" }, h("label", { for: "rounds", text: t["test.roundsLabel"] }), roundsInput);
  const startTestBtn = h("button", { type: "button", class: "btn btn-primary", text: t["test.start"] });
  const startOverBtn = h("button", { type: "button", class: "btn", text: t["test.reset"] });
  const replayBtn = h("button", { type: "button", class: "btn", text: t["test.replay"] });
  const progressEl = h("p", { class: "progress" });
  const progressDots = h("ol", { class: "progress-dots", "aria-hidden": "true" });
  const progressRow = h("div", { class: "progress-row" }, progressEl, progressDots);
  const testStatus = h("p", { class: "test-status", role: "status" });
  const viz = h("canvas", { class: "viz", "aria-hidden": "true" });
  const targetEl = h("div", { class: "target-note" });
  const recordBtn = h("button", { type: "button", class: "btn btn-record", text: t["test.record"] });
  const liveTake = h("p", { class: "hint", hidden: true });
  const feedbackEl = h("p", { class: "feedback", role: "status" });
  const micReqEl = h("p", { class: "hint hint-warn", hidden: true });
  micReqEl.append(t["test.micRequired"], " ", h("a", { href: "#allow-mic", text: t["error.blockedHelpLink"] }));
  const runArea = h("div", { class: "run", hidden: true }, progressRow, testStatus, viz, targetEl, h("div", { class: "actions" }, recordBtn), liveTake, micReqEl, feedbackEl);
  const doneTitle = h("h3", { text: t["result.title"] });
  const doneScore = h("p", { class: "score" });
  const doneTable = h("table", { class: "done-table" });
  const sameBtn = h("button", { type: "button", class: "btn btn-primary", text: t["result.again"] });
  const changeBtn = h("button", { type: "button", class: "btn", text: t["result.change"] });
  const doneArea = h("div", { class: "done", hidden: true }, doneTitle, doneScore, doneTable, h("div", { class: "actions" }, sameBtn, changeBtn));
  const testPanel = h(
    "div",
    { class: "panel", role: "tabpanel", id: "panel-test", "aria-labelledby": "tab-test", hidden: true },
    h("h2", { class: "test-title", text: t["test.title"] }),
    h("p", { class: "test-sub", text: t["test.sub"] }),
    h("p", { class: "mode-hint", text: t["test.hint"] }),
    h("div", { class: "test-form" }, roundsCtl, startTestBtn, replayBtn, startOverBtn),
    runArea,
    doneArea,
  );

  const card = h("div", { class: "card" }, banner, suspendedBtn, tabs, practicePanel, testPanel);
  root.replaceChildren(card);

  // ---------- helpers ----------
  const errorText = (e: MicErrorKind): string =>
    ({
      denied: t["error.blocked"],
      "no-getusermedia": t["error.noGetUserMedia"],
      "no-audiocontext": t["error.noAudioContext"],
      "no-device": t["error.noDevice"],
      failed: t["error.startFailed"],
      insecure: t.errInsecure,
      "device-lost": t.errDeviceLost,
    })[e];

  const mapResult = (e: MicErrorKind) =>
    ({ denied: "denied", "no-device": "no_device", "no-getusermedia": "unsupported", "no-audiocontext": "no_audio_context", failed: "failed", insecure: "unsupported", "device-lost": "failed" })[e];

  const label = (m: number) => noteLabel(m, notation, names);
  const centsText = (c: number) => `${formatCentsMeter(c, locale)} ${t["gauge.centsUnit"]}`;

  async function ensureCtx(): Promise<AudioContext | null> {
    const Ctor = audioContextCtor();
    if (!Ctor) return null;
    if (!ctx || ctx.state === "closed") {
      ctx = new Ctor();
      ctx.addEventListener("statechange", renderSuspended);
    }
    if (ctx.state !== "running") {
      try {
        await ctx.resume();
      } catch {
        /* reported via suspended notice */
      }
    }
    renderSuspended();
    return ctx;
  }

  function renderSuspended(): void {
    const s = ctx?.state as string | undefined;
    const suspended = !!ctx && (s === "suspended" || s === "interrupted");
    dispatchP({ type: "AUDIO_SUSPENDED", value: suspended });
  }

  function dispatchP(e: PracticeEvent): void {
    ps = practiceReducer(ps, e);
    renderPractice();
  }

  function dispatchM(e: MatchEvent): void {
    const before = ms;
    ms = matchReducer(ms, e);
    afterMatch(before);
    renderTest();
  }

  // ---------- key preview (PRD B8) ----------
  async function previewKey(m: number): Promise<void> {
    const c = await ensureCtx();
    if (!c) return;
    playKeyTone(c, m);
    track("key_preview", { octave: Math.floor(m / 12) - 1 });
  }

  // ---------- practice ----------
  async function startListening(): Promise<void> {
    if (ps.phase === "requesting" || isListeningPhase(ps.phase)) return;
    const pre = preflight();
    track("mic_request", { source: "practice" });
    if (pre) {
      dispatchP({ type: "REQUEST" });
      dispatchP({ type: "FAILED", error: pre });
      track("mic_result", { result: mapResult(pre) });
      track("task_error", { tool: "voice-tuner", reason: mapResult(pre) });
      return;
    }
    const c = await ensureCtx();
    dispatchP({ type: "REQUEST" });
    const token = ++requestToken;
    const res = await openMic(() => token === requestToken && dispatchP({ type: "PROMPT_HUNG" }));
    if (token !== requestToken) {
      if (res.ok) stopStream(res.stream); // cancelled while waiting
      return;
    }
    if (!res.ok) {
      dispatchP({ type: "FAILED", error: res.error });
      track("mic_result", { result: mapResult(res.error) });
      track("task_error", { tool: "voice-tuner", reason: mapResult(res.error) });
      return;
    }
    if (!c) {
      stopStream(res.stream);
      dispatchP({ type: "FAILED", error: "no-audiocontext" });
      track("task_error", { tool: "voice-tuner", reason: "no_audiocontext" });
      return;
    }
    track("mic_result", { result: "granted" });
    track("mic_constraints", { processing_off: res.processingOff });
    track("task_start", { tool: "voice-tuner", mode: "practice" });
    stream = res.stream;
    stream.getAudioTracks()[0]?.addEventListener("ended", () => {
      if (isListeningPhase(ps.phase)) {
        teardownPractice();
        dispatchP({ type: "FAILED", error: "device-lost" });
      }
    });
    detector = createDetector(c, stream, DETECTION.visualSmoothingPractice);
    grantedAt = performance.now();
    firstPitchLogged = false;
    pitchedFrames = totalFrames = 0;
    recent.length = 0;
    line.reset();
    line.start();
    dispatchP({ type: "GRANTED", t: grantedAt });
    if (!headphonesShown && isNarrowTouch()) {
      headphonesShown = true;
      show(phonesEl, true);
    }
    loop();
  }

  function loop(): void {
    if (!detector || !isListeningPhase(ps.phase)) return;
    const now = performance.now();
    const f = detector.read();
    totalFrames++;
    const valid = isValidPitch(f);
    if (valid) {
      pitchedFrames++;
      recent.push(f.freq);
      if (recent.length > UI.liveMedianFrames) recent.shift();
      if (!firstPitchLogged) {
        firstPitchLogged = true;
        const ms_ = now - grantedAt;
        track("first_pitch", { ms_since_grant: ms_ < 1000 ? "<1s" : ms_ < 3000 ? "1-3s" : ms_ < 10000 ? "3-10s" : ">10s" });
        track("task_complete", { tool: "voice-tuner", mode: "practice" });
      }
    }
    const shown = valid ? median(recent) : 0;
    line.push(now, valid ? shown : null);
    const prevHint = ps.silenceHint;
    dispatchP({ type: "FRAME", frame: { t: now, rms: f.rms, freq: valid ? shown : f.freq, clarity: f.clarity } });
    if (ps.silenceHint && ps.silenceHint !== prevHint) track("silence_hint_shown", { kind: ps.silenceHint });
    if (view === "line") line.draw(now);
    raf = requestAnimationFrame(loop);
  }

  function teardownPractice(): void {
    cancelAnimationFrame(raf);
    detector?.dispose();
    detector = null;
    stopStream(stream); // AC-P6-1: tracks stopped → browser mic indicator off
    stream = null;
  }

  function stopListening(): void {
    if (ps.phase === "requesting") {
      requestToken++;
      dispatchP({ type: "STOP" });
      return;
    }
    if (!isListeningPhase(ps.phase)) return;
    teardownPractice();
    const now = performance.now();
    line.freeze(now);
    dispatchP({ type: "STOP" });
    const dur = (now - grantedAt) / 1000;
    track("practice_end", {
      duration_bucket: dur < 10 ? "<10s" : dur < 60 ? "10-60s" : dur < 300 ? "1-5m" : ">5m",
      pitched_ratio_bucket: totalFrames ? String(Math.round((pitchedFrames / totalFrames) * 10) / 10) : "0",
    });
    if (view === "line") line.draw(now);
  }

  function renderPractice(): void {
    // banner (shared across tabs, AC-PE-3)
    show(banner, !!ps.error);
    if (ps.error) {
      bannerText.textContent = errorText(ps.error);
      show(bannerLink, ps.error === "denied");
    }
    show(suspendedBtn, ps.audioSuspended);

    const listening = isListeningPhase(ps.phase);
    mainBtn.textContent = listening ? t["mic.stop"] : t["mic.start"];
    mainBtn.disabled = ps.phase === "requesting"; // AC-P1-1
    mainBtn.classList.toggle("is-live", listening);
    mainBtn.setAttribute("aria-busy", String(ps.phase === "requesting"));
    show(hungEl, ps.phase === "requesting" && ps.promptHung);

    const last = ps.last;
    if (last && (ps.phase === "live" || ps.phase === "held" || ps.phase === "stopped")) {
      const n = nearestNote(last.freq);
      noteEl.textContent = label(n.midi);
      hzEl.textContent = `${formatHz(last.freq, locale)} Hz`;
      centsEl.textContent = centsText(n.cents);
      const clamped = Math.max(-METER_SPAN, Math.min(METER_SPAN, n.cents));
      marker.style.transform = `translateX(${clamped}%)`;
      marker.classList.toggle("is-in-tune", Math.abs(n.cents) <= MATCH.inTuneCents);
      marker.classList.toggle("is-sharp", n.cents > MATCH.inTuneCents);
      marker.classList.toggle("is-flat", n.cents < -MATCH.inTuneCents);
      summaryEl.textContent = fmt(t["gauge.summary"], {
        note: label(n.midi),
        hz: formatHz(last.freq, locale),
        cents: formatCentsSummary(n.cents, locale),
      });
      show(summaryEl, true);
      kb.setLive(n.midi, ps.phase !== "live");
    } else {
      noteEl.textContent = t["gauge.notePlaceholder"];
      hzEl.textContent = "";
      centsEl.textContent = t["gauge.centsZero"];
      marker.style.transform = "translateX(0%)";
      marker.classList.remove("is-in-tune", "is-sharp", "is-flat");
      show(summaryEl, false);
      kb.setLive(null);
    }
    readout.classList.toggle("is-held", ps.phase === "held" || ps.phase === "stopped");
    statusEl.classList.toggle("is-busy", ps.phase === "listening");
    statusEl.textContent =
      ps.phase === "requesting"
        ? t["mic.requesting"]
        : ps.phase === "listening"
          ? t["gauge.listening"]
          : ps.phase === "held"
            ? t["gauge.held"]
            : ps.phase === "live"
              ? ""
              : ps.phase === "stopped"
                ? last
                  ? `${t["gauge.held"]} · ${t.statusStopped}`
                  : t.statusStopped
                : t["gauge.ready"];
    show(silenceEl, !!ps.silenceHint && listening);
    if (ps.silenceHint) silenceEl.textContent = ps.silenceHint === "quiet" ? t["silence.quiet"] : t["silence.unclear"];
    show(kbMicNote, listening || (ps.phase === "stopped" && !!last));
    show(lineEmpty, !line.hasData() && !listening);
  }

  // ---------- tabs / view / notation ----------
  function setTab(next: Tab): void {
    if (next === tab) return;
    if (next === "test") stopListening(); // one mic at a time (PRD §6)
    if (next === "practice") endTestHard();
    tab = next;
    history.replaceState(null, "", next === "test" ? "#match-test" : location.pathname + location.search);
    renderTabs();
    track("tool_view", { tab: next === "test" ? "test" : "practice", viewport: isNarrowTouch() ? "mobile" : "desktop" });
  }

  function renderTabs(): void {
    tabPractice.setAttribute("aria-selected", String(tab === "practice"));
    tabTest.setAttribute("aria-selected", String(tab === "test"));
    tabPractice.tabIndex = tab === "practice" ? 0 : -1;
    tabTest.tabIndex = tab === "test" ? 0 : -1;
    show(practicePanel, tab === "practice");
    show(testPanel, tab === "test");
  }

  function setView(next: View): void {
    view = next;
    viewKb.setAttribute("aria-pressed", String(next === "keyboard"));
    viewLine.setAttribute("aria-pressed", String(next === "line"));
    show(kbView, next === "keyboard");
    show(lineView, next === "line");
    track("view_change", { to: next });
    if (next === "line") {
      if (!lineSkeletonDone) {
        lineSkeletonDone = true;
        show(lineSkeleton, true);
        line.canvas.style.visibility = "hidden";
        window.setTimeout(() => {
          show(lineSkeleton, false);
          line.canvas.style.visibility = "";
          line.draw(performance.now());
        }, UI.pitchLineSkeletonMs);
      } else line.draw(performance.now());
    }
    renderPractice();
  }

  function setNotation(n: Notation): void {
    notation = n;
    kb.setNotation(n);
    line.notation = n;
    track("notation_change", { to: n === "fixed-do" ? "fixed_do" : "letter" });
    if (view === "line") line.draw(performance.now());
    renderPractice();
    renderTest();
  }

  // ---------- match test ----------
  function ensureToneOut(c: AudioContext): GainNode {
    if (!toneOut || toneOut.context !== c) {
      toneOut = c.createGain();
      toneAnalyser = c.createAnalyser();
      toneAnalyser.fftSize = DETECTION.visualFftSize;
      toneAnalyser.smoothingTimeConstant = DETECTION.visualSmoothingTest;
      toneOut.connect(toneAnalyser);
      toneOut.connect(c.destination);
    }
    return toneOut;
  }

  async function playTarget(replay: boolean): Promise<void> {
    const c = await ensureCtx();
    const my = session;
    if (!c || ms.target == null) {
      dispatchM({ type: replay ? "REPLAY_DONE" : "PLAY_DONE" });
      return;
    }
    playing?.stop();
    const p = await playTargetTone(c, ms.target, ensureToneOut(c));
    if (my !== session) {
      p.stop();
      return;
    }
    playing = p;
    drawViz();
    await p.done;
    if (my !== session) return;
    playing = null;
    dispatchM({ type: replay ? "REPLAY_DONE" : "PLAY_DONE" });
  }

  function drawViz(): void {
    cancelAnimationFrame(vizRaf);
    const g = viz.getContext("2d");
    if (!g) return;
    const dpr = window.devicePixelRatio || 1;
    const w = viz.clientWidth || 300;
    const hh = viz.clientHeight || 120;
    viz.width = Math.round(w * dpr);
    viz.height = Math.round(hh * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bins = new Uint8Array(toneAnalyser?.frequencyBinCount ?? 1024);
    const bars = 32;
    const active = !!playing;
    const color = getComputedStyle(viz).getPropertyValue("--viz").trim() || "#2f7a78";
    g.clearRect(0, 0, w, hh);
    if (toneAnalyser && active) toneAnalyser.getByteFrequencyData(bins);
    for (let i = 0; i < bars; i++) {
      // log-ish bin spread over the low part of the spectrum
      const idx = Math.min(bins.length - 1, Math.floor(Math.pow(i / bars, 2) * 120) + 1);
      const v = active ? bins[idx] / 255 : 0.08 + 0.04 * Math.sin(i);
      const bh = Math.max(3, v * (hh - 8));
      g.globalAlpha = active ? 0.95 : 0.35;
      g.fillStyle = color;
      g.fillRect(i * (w / bars) + 2, (hh - bh) / 2, w / bars - 4, bh);
    }
    g.globalAlpha = 1;
    if (active) vizRaf = requestAnimationFrame(drawViz);
  }

  async function record(): Promise<void> {
    if (ms.phase === "recording") return stopRecord();
    if (ms.phase !== "awaiting") return;
    playing?.stop();
    playing = null;
    const my = session;
    const c = await ensureCtx();
    if (!testStream) {
      const res = await openMic(() => undefined);
      if (my !== session) {
        if (res.ok) stopStream(res.stream);
        return;
      }
      if (!res.ok || !c) {
        if (res.ok) stopStream(res.stream);
        const err = res.ok ? "no-audiocontext" : res.error;
        dispatchP({ type: "FAILED", error: err }); // shared banner
        dispatchM({ type: "MIC_UNAVAILABLE" }); // T5: stay on this round
        track("test_mic_required");
        track("mic_result", { result: mapResult(err) });
        track("task_error", { tool: "match-test", reason: mapResult(err) });
        return;
      }
      track("mic_request", { source: "test" });
      track("mic_result", { result: "granted" });
      track("mic_constraints", { processing_off: res.processingOff });
      testStream = res.stream;
      if (ps.error) dispatchP({ type: "DISMISS_ERROR" });
      testDetector = createDetector(c, testStream, DETECTION.visualSmoothingTest);
    }
    take = [];
    dispatchM({ type: "RECORD_STARTED" });
    const tick = () => {
      if (ms.phase !== "recording" || !testDetector) return;
      const f = testDetector.read();
      if (isValidPitch(f)) {
        take.push(f.freq);
        const n = nearestNote(f.freq);
        liveTake.textContent = fmt(t["gauge.summary"], { note: label(n.midi), hz: formatHz(f.freq, locale), cents: formatCentsSummary(n.cents, locale) });
      }
      testRaf = requestAnimationFrame(tick);
    };
    liveTake.textContent = "";
    tick();
  }

  function stopRecord(): void {
    cancelAnimationFrame(testRaf);
    const pitches = take;
    take = [];
    dispatchM({ type: "STOP_RECORD", pitchesHz: pitches });
    const r = ms.lastTake;
    if (r) {
      track("test_take", {
        result: r.kind === "in-tune" ? "in_tune" : r.kind === "no-pitch" ? "no_pitch" : r.kind,
        abs_cents_bucket: r.kind === "no-pitch" ? "na" : String(Math.min(100, Math.floor(Math.abs(r.cents) / 10) * 10)),
      });
    }
  }

  function releaseTestMic(): void {
    cancelAnimationFrame(testRaf);
    testDetector?.dispose();
    testDetector = null;
    stopStream(testStream);
    testStream = null;
  }

  function endTestHard(): void {
    session++;
    window.clearTimeout(feedbackTimer);
    playing?.stop();
    playing = null;
    releaseTestMic();
    if (ms.phase !== "form" && ms.phase !== "done") dispatchM({ type: "END" });
  }

  /** Side effects after a match state change. */
  function afterMatch(before: MatchState): void {
    const s = ms;
    if (s.phase === "playing" && (before.phase !== "playing" || before.index !== s.index || before.records !== s.records)) {
      void playTarget(false);
    }
    if (s.replaying && !before.replaying) void playTarget(true);
    if (s.phase === "feedback" && before.phase !== "feedback") {
      const my = session;
      feedbackTimer = window.setTimeout(() => my === session && dispatchM({ type: "FEEDBACK_DONE" }), MATCH.feedbackMs);
    }
    if (s.phase === "done" && before.phase !== "done") {
      session++;
      playing?.stop();
      playing = null;
      releaseTestMic();
      const sm = summary(s);
      track("test_complete", { rounds: s.total, in_tune_count: sm.inTune, ended_early: s.endedEarly });
      track("task_complete", { tool: "match-test", rounds: s.total, in_tune_count: sm.inTune, ended_early: s.endedEarly });
    }
  }

  const resultText = (r: MatchState["lastTake"]): string => {
    if (!r) return "";
    if (r.kind === "no-pitch") return t["test.noPitch"];
    if (r.kind === "in-tune") return t["test.inTune"];
    return fmt(r.kind === "sharp" ? t["test.sharp"] : t["test.flat"], { n: Math.abs(r.cents) });
  };

  function renderTest(): void {
    const s = ms;
    const running = s.phase !== "form" && s.phase !== "done";
    startTestBtn.textContent = running ? t["test.end"] : t["test.start"];
    show(replayBtn, running);
    replayBtn.disabled = !(s.phase === "awaiting") || s.replaying;
    roundsInput.disabled = running;
    if (document.activeElement !== roundsInput) roundsInput.value = String(s.roundsSetting);
    show(runArea, running);
    show(doneArea, s.phase === "done");
    if (running) {
      progressEl.textContent = fmt(t["test.progress"], { current: s.index + 1, total: s.total });
      progressDots.replaceChildren(
        ...Array.from({ length: s.total }, (_, i) => {
          const rec = s.records[i];
          const cls = rec
            ? rec.result.kind === "in-tune"
              ? "is-in-tune"
              : rec.result.kind === "no-pitch"
                ? "is-miss"
                : "is-off"
            : i === s.index
              ? "is-current"
              : "";
          return h("li", cls ? { class: cls } : {});
        }),
      );
      const isPlaying = s.phase === "playing" || s.replaying;
      testStatus.classList.toggle("is-busy", isPlaying || s.phase === "recording");
      testStatus.classList.toggle("is-recording", s.phase === "recording");
      testStatus.textContent = isPlaying
        ? t["test.playing"]
        : s.phase === "recording"
          ? t.recordingNow
          : s.phase === "awaiting"
            ? t["test.yourTurn"]
            : "";
      viz.classList.toggle("is-active", isPlaying);
      targetEl.textContent = s.target != null && s.phase !== "playing" ? label(s.target) : "";
      show(targetEl, s.phase !== "playing");
      show(recordBtn, s.phase === "awaiting" || s.phase === "recording");
      recordBtn.textContent = s.phase === "recording" ? t["test.stopTake"] : t["test.record"];
      recordBtn.classList.toggle("is-recording", s.phase === "recording");
      recordBtn.disabled = s.replaying;
      show(liveTake, s.phase === "recording");
      show(micReqEl, s.micRequired);
      const fb = s.phase === "feedback" ? resultText(s.lastTake) : s.phase === "awaiting" && s.lastTake?.kind === "no-pitch" ? `${t["test.noPitch"]} ${t.retryNoPitch}` : "";
      feedbackEl.textContent = fb;
      feedbackEl.dataset.kind = s.phase === "feedback" ? s.lastTake?.kind ?? "" : "";
      if (!isPlaying) drawViz();
    }
    if (s.phase === "done") {
      const sm = summary(s);
      doneScore.textContent = fmt(t["result.summary"], { k: sm.inTune, n: sm.judged });
      doneTable.replaceChildren(
        h("thead", {}, h("tr", {}, h("th", { scope: "col", text: t.doneTarget }), h("th", { scope: "col", text: t.doneResult }))),
        h("tbody", {}, ...s.records.map((r) => h("tr", {}, h("td", { text: label(r.target) }), h("td", { text: resultText(r.result) })))),
      );
    }
  }

  // ---------- events ----------
  mainBtn.addEventListener("click", () => (isListeningPhase(ps.phase) ? stopListening() : void startListening()));
  hungCancel.addEventListener("click", () => stopListening());
  suspendedBtn.addEventListener("click", () => void ensureCtx());
  tabPractice.addEventListener("click", () => setTab("practice"));
  tabTest.addEventListener("click", () => setTab("test"));
  tabs.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      setTab(tab === "practice" ? "test" : "practice");
      (tab === "practice" ? tabPractice : tabTest).focus();
    }
  });
  viewKb.addEventListener("click", () => setView("keyboard"));
  viewLine.addEventListener("click", () => setView("line"));
  notationSel.addEventListener("change", () => setNotation(notationSel.value as Notation));
  roundsInput.addEventListener("change", () => dispatchM({ type: "SET_ROUNDS", value: roundsInput.value }));
  startTestBtn.addEventListener("click", async () => {
    if (ms.phase !== "form" && ms.phase !== "done") {
      endTestHard();
      return;
    }
    dispatchM({ type: "SET_ROUNDS", value: roundsInput.value });
    await ensureCtx(); // unlock audio inside the gesture
    session++;
    track("test_start", { rounds: ms.roundsSetting });
    track("task_start", { tool: "match-test", rounds: ms.roundsSetting });
    dispatchM({ type: "START" });
  });
  startOverBtn.addEventListener("click", () => {
    endTestHard();
    dispatchM({ type: "START_OVER" });
  });
  replayBtn.addEventListener("click", () => dispatchM({ type: "REPLAY" }));
  recordBtn.addEventListener("click", () => void record());
  sameBtn.addEventListener("click", async () => {
    await ensureCtx();
    session++;
    track("test_restart", { type: "same" });
    dispatchM({ type: "SAME_AGAIN" });
  });
  changeBtn.addEventListener("click", () => {
    track("test_restart", { type: "change" });
    dispatchM({ type: "CHANGE_SETTINGS" });
    roundsInput.focus();
  });
  document.querySelectorAll<HTMLDetailsElement>(".faq details").forEach((d, i) =>
    d.addEventListener("toggle", () => d.open && track("faq_open", { id: i + 1 })),
  );
  window.addEventListener("pagehide", () => {
    teardownPractice();
    releaseTestMic();
  });

  // ---------- initial render ----------
  renderTabs();
  renderPractice();
  renderTest();
  track("tool_view", { tab, viewport: isNarrowTouch() ? "mobile" : "desktop" });
}
