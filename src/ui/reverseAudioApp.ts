/**
 * Local reverse-audio tool.
 * Share is a user-initiated browser share sheet for a WAV that already exists.
 * It is not an upload to SingMatch. Save remains available as a download.
 */
import { audioContextCtor } from "../audio/mic.ts";
import { ClipPlayer } from "../audio/playback.ts";
import { micErrorCode, openReverseMic, PcmRecorder, processingNote, type ProcessingReport } from "../audio/capture.ts";
import { playbackEnergy } from "../audio/playbackEnergy.ts";
import { encodeWavPcm16, reverseClip, type PcmClip } from "../audio/wav.ts";
import { UI } from "../lib/config.ts";
import { readAudioFile, type DecodedBuffer } from "../lib/reverse/loadFile.ts";
import { initialReverse, reduceReverse, reverseControls, reverseErrorText, reverseStatus, type ReverseSession } from "../lib/reverse/session.ts";
import { track } from "../lib/track.ts";
import { h } from "./dom.ts";
import { drawReverseWave } from "./reverseWave.ts";

function must<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
}

function setDisabled(control: { disabled: boolean }, disabled: boolean): void {
  control.disabled = disabled;
}

function describeClip(clip: PcmClip): string {
  const seconds = (clip.channels[0].length / clip.sampleRate).toFixed(2);
  const channels = clip.channels.length === 1 ? "1 channel" : `${clip.channels.length} channels`;
  const via =
    clip.origin === "wav-pcm"
      ? "16-bit PCM WAV, sample values reversed with no level change."
      : clip.origin === "recording"
        ? "Microphone take, stored as one channel of 16-bit PCM with no level boost."
        : "Decoded by the browser, then stored as 16-bit PCM with no level boost.";
  return `${seconds} s · ${clip.sampleRate} Hz · ${channels}. ${via}`;
}

async function browserDecode(bytes: ArrayBuffer): Promise<DecodedBuffer | null> {
  const Ctor = audioContextCtor();
  if (!Ctor) return null;
  const ctx = new Ctor();
  try {
    return await ctx.decodeAudioData(bytes.slice(0));
  } catch {
    return null;
  } finally {
    await ctx.close();
  }
}

function downloadWav(clip: PcmClip, filename: string): void {
  const bytes = encodeWavPcm16(clip);
  const blob = new Blob([bytes], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  const link = h("a", { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

async function shareOrDownload(clip: PcmClip, filename: string): Promise<void> {
  const bytes = encodeWavPcm16(clip);
  const file = new File([bytes], filename, { type: "audio/wav" });
  const data = { files: [file], title: "Reversed audio" };
  if (typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare(data)) {
    try {
      await navigator.share(data);
      return;
    } catch (err) {
      const name = err && typeof err === "object" && "name" in err ? String((err as { name: string }).name) : "";
      if (name === "AbortError") return;
    }
  }
  downloadWav(clip, filename);
}

export function mountReverseAudio(root: HTMLElement): void {
  const status = must<HTMLElement>(root, "#rev-status");
  const errorEl = must<HTMLElement>(root, "#rev-error");
  const waveLabel = must<HTMLElement>(root, "#rev-wave-label");
  const canvas = must<HTMLCanvasElement>(root, "#rev-wave");
  const recordBtn = must<HTMLButtonElement>(root, "#rev-record");
  const chooseBtn = must<HTMLButtonElement>(root, "#rev-choose");
  const fileInput = must<HTMLInputElement>(root, "#rev-file");
  const playOriginal = must<HTMLButtonElement>(root, "#rev-play-original");
  const playReversed = must<HTMLButtonElement>(root, "#rev-play-reversed");
  const saveOriginal = must<HTMLButtonElement>(root, "#rev-save-original");
  const saveReversed = must<HTMLButtonElement>(root, "#rev-save-reversed");
  const clearBtn = must<HTMLButtonElement>(root, "#rev-clear");
  const note = must<HTMLElement>(root, "#rev-note");
  const outputs = must<HTMLElement>(root, "#rev-outputs");

  let session: ReverseSession = initialReverse();
  let clip: PcmClip | null = null;
  let reversed: PcmClip | null = null;
  let playing: "original" | "reversed" | null = null;
  let report: ProcessingReport | null = null;
  const player = new ClipPlayer();
  let recorder: PcmRecorder | null = null;
  let hung = 0;
  let waitingLong = false;
  let waveFrame = 0;
  let shown: "original" | "reversed" | null = null;

  function paint(): void {
    const controls = reverseControls(session);
    status.textContent = session.phase === "preparing" && waitingLong ? "Preparing recording… Still waiting for the microphone permission prompt." : reverseStatus(session);
    errorEl.hidden = !session.error;
    errorEl.textContent = session.error ? reverseErrorText(session.error) : "";
    setDisabled(playOriginal, !controls.playOriginal);
    setDisabled(playReversed, !controls.playReversed);
    setDisabled(saveOriginal, !controls.saveOriginal);
    setDisabled(saveReversed, !controls.saveReversed);
    setDisabled(clearBtn, !controls.clear);
    setDisabled(chooseBtn, !controls.chooseFile);
    setDisabled(fileInput, !controls.chooseFile);
    setDisabled(recordBtn, !controls.record && session.phase !== "preparing");
    if (session.phase === "preparing" || session.phase === "processing") recordBtn.disabled = true;
    recordBtn.textContent = session.phase === "recording" ? "Stop recording" : session.phase === "preparing" ? "Preparing recording…" : "Start recording";
    recordBtn.classList.toggle("is-recording", session.phase === "recording");
    playOriginal.textContent = playing === "original" ? "Pause" : "Play original";
    playReversed.textContent = playing === "reversed" ? "Pause" : "Play reversed";
    const share = outputs.querySelector<HTMLButtonElement>("#rev-share");
    if (controls.share) {
      if (!share) {
        const button = h("button", { type: "button", class: "btn", id: "rev-share", text: "Share reversed WAV" });
        button.addEventListener("click", () => {
          if (reversed) {
            track("export", { tool: "reverse-audio", format: "wav", direction: "reversed_share" });
            void shareOrDownload(reversed, "singmatch-reversed.wav");
          }
        });
        outputs.append(button);
      }
    } else {
      share?.remove();
    }
    if (clip && session.phase === "ready") {
      const extra = clip.origin === "recording" && report ? ` ${processingNote(report)}` : "";
      note.textContent = `${describeClip(clip)}${extra}`;
    } else if (!clip) {
      note.textContent = "";
    }
    syncWave();
  }

  function stopWave(): void {
    if (waveFrame) cancelAnimationFrame(waveFrame);
    waveFrame = 0;
  }

  function heardClip(): PcmClip | null {
    if (!clip || session.phase !== "ready") return null;
    if (shown === "reversed" && reversed) return reversed;
    return clip;
  }

  function paintWave(): void {
    const heard = heardClip();
    if (!heard) {
      drawReverseWave(canvas, null);
      waveLabel.textContent = "Waveform of the clip. Nothing is loaded yet.";
      return;
    }
    drawReverseWave(canvas, playbackEnergy(heard.channels, heard.sampleRate, player.currentTime()));
    const which = shown === "reversed" ? "reversed" : "original";
    waveLabel.textContent = playing ? `Waveform of the ${which} clip, following playback.` : `Waveform of the ${which} clip.`;
  }

  function waveLoop(): void {
    if (!playing) {
      waveFrame = 0;
      paintWave();
      return;
    }
    paintWave();
    waveFrame = requestAnimationFrame(waveLoop);
  }

  function syncWave(): void {
    if (!playing) stopWave();
    paintWave();
    if (playing && !waveFrame) waveFrame = requestAnimationFrame(waveLoop);
  }

  function stopPlayback(): void {
    player.stop();
    playing = null;
  }

  function useClip(next: PcmClip): void {
    clip = next;
    reversed = reverseClip(next);
    shown = null;
    session = reduceReverse(session, { type: "clip-ready" });
    track("task_complete", { tool: "reverse-audio", origin: next.origin });
    paint();
  }

  async function toggle(which: "original" | "reversed"): Promise<void> {
    const target = which === "original" ? clip : reversed;
    if (!target || !reverseControls(session).playOriginal) return;
    try {
      if (playing === which) {
        player.pause();
        playing = null;
        shown = which;
        paint();
        return;
      }
      shown = which;
      playing = which;
      paint();
      await player.play(target, () => {
        if (playing === which) playing = null;
        shown = which;
        paint();
      });
    } catch {
      playing = null;
      session = reduceReverse(session, { type: "playback-failed" });
      paint();
    }
  }

  recordBtn.addEventListener("click", async () => {
    if (session.phase === "recording") {
    window.clearTimeout(hung);
    hung = 0;
    waitingLong = false;
    session = reduceReverse(session, { type: "record-stop" });
      paint();
      try {
        const take = recorder?.finish();
        recorder = null;
        if (!take) throw new Error("empty");
        useClip(take);
      } catch {
        recorder = null;
        session = reduceReverse(session, { type: "clip-failed", error: "prepare" });
        track("task_error", { tool: "reverse-audio", reason: "prepare" });
        paint();
      }
      return;
    }
    if (session.phase !== "idle" && session.phase !== "ready") return;
    stopPlayback();
    track("task_start", { tool: "reverse-audio", origin: "recording" });
    session = reduceReverse(session, { type: "record" });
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
      const code = micErrorCode(opened.error);
      session = reduceReverse(session, { type: "mic-failed", error: code });
      track("task_error", { tool: "reverse-audio", reason: code });
      paint();
      return;
    }
    const Ctor = audioContextCtor();
    if (!Ctor) {
      opened.stream.getTracks().forEach((track) => track.stop());
      session = reduceReverse(session, { type: "mic-failed", error: "mic-unsupported" });
      track("task_error", { tool: "reverse-audio", reason: "mic-unsupported" });
      paint();
      return;
    }
    try {
      const ctx = new Ctor();
      if (ctx.state === "suspended") await ctx.resume();
      report = opened.processing;
      recorder = new PcmRecorder(ctx, opened.stream);
      recorder.start();
      session = reduceReverse(session, { type: "mic-opened" });
      paint();
    } catch {
      opened.stream.getTracks().forEach((track) => track.stop());
      session = reduceReverse(session, { type: "mic-failed", error: "prepare" });
      track("task_error", { tool: "reverse-audio", reason: "prepare" });
      paint();
    }
  });

  chooseBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file || file.size <= 0) {
      fileInput.value = "";
      session = reduceReverse(session, { type: "empty-file" });
      paint();
      return;
    }
    if (session.phase === "preparing" || session.phase === "recording") return;
    stopPlayback();
    track("task_start", { tool: "reverse-audio", origin: "file" });
    session = reduceReverse(session, { type: "import-start" });
    paint();
    const loaded = await readAudioFile(file, browserDecode);
    fileInput.value = "";
    if (!loaded.ok) {
      session = reduceReverse(session, { type: "clip-failed", error: loaded.error });
      track("task_error", { tool: "reverse-audio", reason: loaded.error });
      paint();
      return;
    }
    report = null;
    useClip(loaded.clip);
  });

  playOriginal.addEventListener("click", () => void toggle("original"));
  playReversed.addEventListener("click", () => void toggle("reversed"));
  saveOriginal.addEventListener("click", () => {
    if (clip && reverseControls(session).saveOriginal) {
      track("export", { tool: "reverse-audio", format: "wav", direction: "original" });
      downloadWav(clip, "singmatch-original.wav");
    }
  });
  saveReversed.addEventListener("click", () => {
    if (reversed && reverseControls(session).saveReversed) {
      track("export", { tool: "reverse-audio", format: "wav", direction: "reversed" });
      downloadWav(reversed, "singmatch-reversed.wav");
    }
  });
  clearBtn.addEventListener("click", () => {
    stopPlayback();
    clip = null;
    reversed = null;
    shown = null;
    report = null;
    session = reduceReverse(session, { type: "clear" });
    const context = canvas.getContext("2d");
    context?.clearRect(0, 0, canvas.width, canvas.height);
    paint();
  });

  paint();
}
