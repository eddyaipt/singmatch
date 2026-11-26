/** On-device reverse-word round. With friends does not create a link or upload audio. */
import { audioContextCtor } from "../audio/mic.ts";
import { ClipPlayer } from "../audio/playback.ts";
import { micErrorCode, openReverseMic, PcmRecorder, processingNote } from "../audio/capture.ts";
import { reverseClip, type PcmClip } from "../audio/wav.ts";
import { mysteryClip, synthesizeWord } from "../audio/wordSynth.ts";
import { UI } from "../lib/config.ts";
import { reverseErrorText, type ReverseError } from "../lib/reverse/session.ts";
import { STARTER_WORD_LIST } from "../data/starterWords.ts";
import { initialWord, pickNextIndex, wordAt, wordControls, type WordSession } from "../lib/tools/words.ts";
import { drawWave } from "./wave.ts";

function must<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
}

export function mountGuessWord(root: HTMLElement): void {
  const deviceBtn = must<HTMLButtonElement>(root, "#word-device");
  const friendsBtn = must<HTMLButtonElement>(root, "#word-friends");
  const friendsNote = must<HTMLElement>(root, "#word-friends-note");
  const panel = must<HTMLElement>(root, "#word-device-panel");
  const status = must<HTMLElement>(root, "#word-status");
  const errorEl = must<HTMLElement>(root, "#word-error");
  const waveLabel = must<HTMLElement>(root, "#word-wave-label");
  const canvas = must<HTMLCanvasElement>(root, "#word-wave");
  const newBtn = must<HTMLButtonElement>(root, "#word-new");
  const playBtn = must<HTMLButtonElement>(root, "#word-play");
  const recordBtn = must<HTMLButtonElement>(root, "#word-record");
  const revealBtn = must<HTMLButtonElement>(root, "#word-reveal");
  const playCopy = must<HTMLButtonElement>(root, "#word-play-copy");
  const playFlipped = must<HTMLButtonElement>(root, "#word-play-flipped");
  const playForward = must<HTMLButtonElement>(root, "#word-play-forward");
  const answer = must<HTMLElement>(root, "#word-answer");

  let session: WordSession = initialWord();
  let mystery: PcmClip | null = null;
  let forward: PcmClip | null = null;
  let copy: PcmClip | null = null;
  let playing: string | null = null;
  let recorder: PcmRecorder | null = null;
  let hung = 0;
  let waitingLong = false;
  let revealedBeforeRecord = false;
  let micNote = "";
  const player = new ClipPlayer();
  const words = STARTER_WORD_LIST.words;

  function paint(): void {
    const controls = wordControls(session);
    const friends = session.mode === "friends";
    deviceBtn.setAttribute("aria-pressed", friends ? "false" : "true");
    friendsBtn.setAttribute("aria-pressed", friends ? "true" : "false");
    deviceBtn.classList.toggle("btn-primary", !friends);
    friendsBtn.classList.toggle("btn-primary", friends);
    friendsNote.hidden = !friends;
    panel.hidden = friends;
    newBtn.disabled = !controls.newWord;
    playBtn.disabled = !controls.playBackwards;
    recordBtn.disabled = !controls.record;
    revealBtn.disabled = !controls.reveal;
    playCopy.disabled = !controls.playCopy;
    playFlipped.disabled = !controls.playFlipped;
    playForward.disabled = !controls.playForward;
    playForward.hidden = session.phase !== "revealed";
    recordBtn.textContent = session.phase === "recording" ? "Stop recording" : session.phase === "preparing" ? "Preparing recording…" : "Record your copy";
    recordBtn.classList.toggle("is-recording", session.phase === "recording");
    playBtn.textContent = playing === "mystery" ? "Pause" : "Play it backwards";
    playCopy.textContent = playing === "copy" ? "Pause" : "Play your copy";
    playFlipped.textContent = playing === "flipped" ? "Pause" : "Play your copy flipped forward";
    playForward.textContent = playing === "forward" ? "Pause" : "Play the word forward";
    errorEl.hidden = !session.error && !micNote;
    errorEl.textContent = session.error || micNote;
    if (friends) return;
    if (session.phase === "preparing") status.textContent = waitingLong ? "Preparing recording… Still waiting for the microphone permission prompt." : "Preparing recording…";
    else if (session.phase === "recording") status.textContent = "Recording your copy. Stop when you are done.";
    else if (session.phase === "revealed") status.textContent = "The spelling is visible. Play the word forward to hear the synthesized reading before it was reversed.";
    else if (session.wordIndex != null) status.textContent = "A starter word is loaded. The spelling stays hidden until you reveal it.";
    else status.textContent = "Choose New word to hear a starter word backwards. The spelling stays hidden until you reveal it.";
    answer.hidden = session.phase !== "revealed";
    if (session.phase === "revealed") {
      const word = wordAt(session.wordIndex);
      answer.textContent = word ? `The word is ${word}.` : "";
    } else {
      answer.textContent = "";
    }
    if (mystery && session.wordIndex != null) {
      drawWave(canvas, mystery.channels[0]);
      waveLabel.textContent = "Waveform of the backwards sound.";
    }
  }

  function stopPlayback(): void {
    player.stop();
    playing = null;
  }

  async function toggle(name: string, clip: PcmClip | null): Promise<void> {
    if (!clip) return;
    try {
      if (playing === name) {
        player.pause();
        playing = null;
        paint();
        return;
      }
      playing = name;
      paint();
      await player.play(clip, () => {
        if (playing === name) playing = null;
        paint();
      });
    } catch {
      playing = null;
      session = { ...session, error: reverseErrorText("playback") };
      paint();
    }
  }

  function failMic(code: ReverseError): void {
    session = { ...session, phase: session.wordIndex != null ? (session.phase === "revealed" ? "revealed" : "mystery") : "idle", error: reverseErrorText(code) };
    paint();
  }

  deviceBtn.addEventListener("click", () => {
    session = { ...session, mode: "device", error: null };
    paint();
  });
  friendsBtn.addEventListener("click", () => {
    stopPlayback();
    session = { ...session, mode: "friends", error: null };
    paint();
  });
  newBtn.addEventListener("click", () => {
    stopPlayback();
    const index = pickNextIndex(words.length, session.wordIndex ?? -1);
    const word = words[index];
    forward = synthesizeWord(word);
    mystery = mysteryClip(word);
    copy = null;
    session = { mode: "device", phase: "mystery", wordIndex: index, hasCopy: false, error: null };
    paint();
  });
  playBtn.addEventListener("click", () => void toggle("mystery", mystery));
  revealBtn.addEventListener("click", () => {
    if (session.wordIndex == null || session.mode !== "device") return;
    session = { ...session, phase: "revealed", error: null };
    paint();
  });
  playCopy.addEventListener("click", () => void toggle("copy", copy));
  playFlipped.addEventListener("click", () => void toggle("flipped", copy ? reverseClip(copy) : null));
  playForward.addEventListener("click", () => void toggle("forward", forward));

  recordBtn.addEventListener("click", async () => {
    if (session.phase === "recording") {
      window.clearTimeout(hung);
      hung = 0;
      waitingLong = false;
      try {
        const take = recorder?.finish();
        recorder = null;
        if (!take) throw new Error("empty");
        copy = take;
        session = { ...session, phase: revealedBeforeRecord ? "revealed" : "mystery", hasCopy: true, error: null };
        paint();
      } catch {
        recorder = null;
        session = { ...session, phase: revealedBeforeRecord ? "revealed" : "mystery", error: reverseErrorText("prepare") };
        paint();
      }
      return;
    }
    if (!wordControls(session).record) return;
    stopPlayback();
    revealedBeforeRecord = session.phase === "revealed";
    session = { ...session, phase: "preparing", error: null };
    micNote = "";
    waitingLong = false;
    hung = window.setTimeout(() => {
      waitingLong = true;
      if (session.phase === "preparing") paint();
    }, UI.micPromptHungMs);
    paint();
    const opened = await openReverseMic();
    window.clearTimeout(hung);
    waitingLong = false;
    if (session.phase !== "preparing") {
      if (opened.ok) opened.stream.getTracks().forEach((track) => track.stop());
      return;
    }
    if (!opened.ok) {
      session = { ...session, phase: revealedBeforeRecord ? "revealed" : "mystery" };
      failMic(micErrorCode(opened.error));
      return;
    }
    const Ctor = audioContextCtor();
    if (!Ctor) {
      opened.stream.getTracks().forEach((track) => track.stop());
      session = { ...session, phase: revealedBeforeRecord ? "revealed" : "mystery" };
      failMic("mic-unsupported");
      return;
    }
    try {
      const ctx = new Ctor();
      if (ctx.state === "suspended") await ctx.resume();
      recorder = new PcmRecorder(ctx, opened.stream);
      recorder.start();
      session = { ...session, phase: "recording", error: null };
      micNote = opened.processing === "off" ? "" : processingNote(opened.processing);
      paint();
    } catch {
      opened.stream.getTracks().forEach((track) => track.stop());
      session = { ...session, phase: revealedBeforeRecord ? "revealed" : "mystery" };
      failMic("prepare");
    }
  });

  paint();
}
