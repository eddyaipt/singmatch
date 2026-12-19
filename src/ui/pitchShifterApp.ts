/**
 * File pitch shifter. Semitone shift keeps the clip length (rate 1).
 * The sample button sets +12 and loads A4; Shift still has to be clicked.
 * This page does not open a microphone and does not export anything except WAV.
 */
import { audioContextCtor } from "../audio/mic.ts";
import { decodePitchFile, type DecodedAudioBuffer, type PitchAudio } from "../audio/decodePitchFile.ts";
import { shiftPitchKeepDuration, type ShiftResult } from "../audio/shiftPitch.ts";
import { encodeWavPcm16, floatsToClip } from "../audio/wav.ts";
import { loadSampleFile } from "../lib/pitch/sampleFile.ts";
import { track } from "../lib/track.ts";

function must<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
}

function browserDecode(ctx: AudioContext): (bytes: ArrayBuffer) => Promise<DecodedAudioBuffer> {
  return (bytes) => ctx.decodeAudioData(bytes.slice(0));
}

function labelSemitones(n: number): string {
  if (n === 0) return "0 (unison)";
  return n > 0 ? `+${n}` : String(n);
}

function readSemitones(input: HTMLInputElement): number {
  const n = Math.round(Number(input.value));
  if (!Number.isFinite(n)) return 0;
  return Math.min(12, Math.max(-12, n));
}

export function mountPitchShifter(root: ParentNode): void {
  const fileInput = must<HTMLInputElement>(root, "#sh-file");
  const chooseBtn = must<HTMLButtonElement>(root, "#sh-choose");
  const fileMeta = must<HTMLElement>(root, "#sh-file-meta");
  const semi = must<HTMLInputElement>(root, "#sh-semi");
  const semiLabel = must<HTMLElement>(root, "#sh-semi-label");
  const processBtn = must<HTMLButtonElement>(root, "#sh-process");
  const playOrig = must<HTMLButtonElement>(root, "#sh-play-orig");
  const playShift = must<HTMLButtonElement>(root, "#sh-preview");
  const stopBtn = must<HTMLButtonElement>(root, "#sh-stop");
  const downloadBtn = must<HTMLButtonElement>(root, "#sh-download");
  const status = must<HTMLElement>(root, "#sh-status");
  const clearBtn = must<HTMLButtonElement>(root, "#sh-clear");
  const trySample = must<HTMLButtonElement>(root, "#sh-sample");
  const previewHint = must<HTMLElement>(root, "#sh-preview-hint");
  const previewHintIdle = previewHint.textContent ?? "";

  let audioCtx: AudioContext | null = null;
  let original: PitchAudio | null = null;
  let shifted: ShiftResult | null = null;
  const playing: AudioBufferSourceNode[] = [];

  function ctx(): AudioContext {
    if (!audioCtx) {
      const Ctor = audioContextCtor();
      if (!Ctor) throw new Error("This browser has no Web Audio support for a pitch shift.");
      audioCtx = new Ctor();
    }
    return audioCtx;
  }

  function stop(): void {
    for (const src of playing) {
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
    }
    playing.length = 0;
    stopBtn.disabled = true;
  }

  function playBuffer(channels: Float32Array[], sampleRate: number): void {
    stop();
    const context = ctx();
    const buffer = context.createBuffer(channels.length, channels[0].length, sampleRate);
    for (let i = 0; i < channels.length; i++) buffer.getChannelData(i).set(channels[i]);
    const src = context.createBufferSource();
    src.buffer = buffer;
    src.connect(context.destination);
    src.onended = () => {
      const index = playing.indexOf(src);
      if (index >= 0) playing.splice(index, 1);
      if (!playing.length) stopBtn.disabled = true;
    };
    src.start();
    playing.push(src);
    stopBtn.disabled = false;
    status.className = "rev-status";
  }

  semi.addEventListener("input", () => {
    const n = readSemitones(semi);
    semi.value = String(n);
    semiLabel.textContent = labelSemitones(n);
    shifted = null;
    playShift.disabled = true;
    downloadBtn.disabled = true;
    previewHint.textContent = previewHintIdle;
    if (original) status.textContent = "Semitone setting changed. Run shift again to refresh the preview.";
  });

  fileInput.addEventListener("change", async () => {
    stop();
    original = null;
    shifted = null;
    processBtn.disabled = true;
    playOrig.disabled = true;
    playShift.disabled = true;
    downloadBtn.disabled = true;
    previewHint.textContent = previewHintIdle;
    status.className = "rev-status";
    status.textContent = "";
    const file = fileInput.files?.[0];
    if (!file) {
      fileMeta.textContent =
        "Choose a local audio file, or try the 1-second A4 sample (440 Hz), then set how many semitones to raise or lower its pitch. Shift, Preview, and Download stay off until a file is ready and, for the last two, until the shift has finished.";
      return;
    }
    fileMeta.textContent = `${file.name} · ${(file.size / 1024).toFixed(1)} KB`;
    clearBtn.disabled = false;
    status.textContent = "Decoding…";
    try {
      original = await decodePitchFile(file, async (bytes) => {
        const context = ctx();
        if (context.state === "suspended") await context.resume();
        return browserDecode(context)(bytes);
      });
      processBtn.disabled = false;
      playOrig.disabled = false;
      const n = readSemitones(semi);
      const hint =
        n === 0
          ? "Set the semitones, then click “Shift and prepare preview”."
          : `Semitones are set to ${labelSemitones(n)}. Click “Shift and prepare preview”, then Preview or Download WAV.`;
      status.textContent = `Ready to shift · ${original.durationSec.toFixed(2)}s · ${original.channels.length} ch · ${original.sampleRate} Hz · ${original.origin}. ${hint}`;
    } catch (err) {
      status.className = "rev-status is-error";
      status.textContent = err instanceof Error ? err.message : "The file could not be decoded.";
    }
  });

  processBtn.addEventListener("click", async () => {
    if (!original) return;
    stop();
    processBtn.disabled = true;
    status.className = "rev-status";
    previewHint.textContent = previewHintIdle;
    status.textContent = "Shifting pitch. The length of the clip stays the same.";
    const semitones = readSemitones(semi);
    track("task_start", { tool: "pitch-shifter", semitones });
    try {
      const started = performance.now();
      shifted = await shiftPitchKeepDuration(original.channels, original.sampleRate, semitones);
      const ms = Math.round(performance.now() - started);
      playShift.disabled = false;
      downloadBtn.disabled = false;
      previewHint.textContent = "Preview and Download WAV are ready.";
      const same = Math.abs(shifted.durationSec - original.durationSec) < 1 / original.sampleRate + 1e-9;
      status.textContent = `Shifted ${labelSemitones(semitones)} in ${ms} ms. Duration kept: ${shifted.durationSec.toFixed(3)}s (input ${original.durationSec.toFixed(3)}s)${same ? "" : " — length mismatch, unexpected"}.`;
      track("task_complete", { tool: "pitch-shifter", semitones });
    } catch (err) {
      status.className = "rev-status is-error";
      status.textContent = err instanceof Error ? err.message : "The shift failed in this browser.";
      shifted = null;
      playShift.disabled = true;
      downloadBtn.disabled = true;
      track("task_error", { tool: "pitch-shifter", reason: "shift_failed" });
    } finally {
      processBtn.disabled = !original;
    }
  });

  playOrig.addEventListener("click", async () => {
    if (!original) return;
    try {
      const context = ctx();
      if (context.state === "suspended") await context.resume();
      playBuffer(original.channels, original.sampleRate);
    } catch {
      status.className = "rev-status is-error";
      status.textContent = "Preview could not start. Try a different file, or try again.";
    }
  });
  playShift.addEventListener("click", async () => {
    if (!shifted) return;
    try {
      const context = ctx();
      if (context.state === "suspended") await context.resume();
      playBuffer(shifted.channels, shifted.sampleRate);
    } catch {
      status.className = "rev-status is-error";
      status.textContent = "Preview could not start. Try a different file, or try again.";
    }
  });
  stopBtn.addEventListener("click", stop);

  downloadBtn.addEventListener("click", () => {
    if (!shifted) return;
    const clip = floatsToClip(shifted.channels, shifted.sampleRate, "browser-decode");
    const bytes = encodeWavPcm16(clip);
    const blob = new Blob([Uint8Array.from(bytes)], { type: "audio/wav" });
    const a = document.createElement("a");
    const n = readSemitones(semi);
    const tag = n === 0 ? "0st" : n > 0 ? `plus${n}st` : `minus${Math.abs(n)}st`;
    a.href = URL.createObjectURL(blob);
    a.download = `pitch-shift-${tag}.wav`;
    a.click();
    track("export", { tool: "pitch-shifter", format: "wav", semitones: n });
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  function resetShifter(): void {
    stop();
    fileInput.value = "";
    original = null;
    shifted = null;
    processBtn.disabled = true;
    playOrig.disabled = true;
    playShift.disabled = true;
    downloadBtn.disabled = true;
    clearBtn.disabled = true;
    status.className = "rev-status";
    status.textContent = "";
    previewHint.textContent = previewHintIdle;
    fileMeta.textContent =
      "Choose a local audio file, or try the 1-second A4 sample (440 Hz), then set how many semitones to raise or lower its pitch. Shift, Preview, and Download stay off until a file is ready and, for the last two, until the shift has finished.";
    semi.value = "0";
    semiLabel.textContent = labelSemitones(0);
  }

  clearBtn.addEventListener("click", resetShifter);
  chooseBtn.addEventListener("click", () => fileInput.click());
  trySample.addEventListener("click", async () => {
    status.className = "rev-status";
    status.textContent = "Loading the A4 sample…";
    try {
      semi.value = "12";
      semiLabel.textContent = labelSemitones(12);
      shifted = null;
      playShift.disabled = true;
      downloadBtn.disabled = true;
      await loadSampleFile(fileInput);
    } catch (err) {
      status.className = "rev-status is-error";
      status.textContent = err instanceof Error ? err.message : "The sample could not be loaded.";
    }
  });
}
