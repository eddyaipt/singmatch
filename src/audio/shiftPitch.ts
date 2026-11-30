/**
 * Offline pitch shift that keeps duration.
 * signalsmith-stretch 1.3.2 is called with semitones and rate 1.
 * Clip length is not changed by playing the buffer faster or slower.
 *
 * OfflineAudioContext rendering has hung in headless runs. The call is guarded
 * by a timeout (20 seconds by default). A hang is reported; the library is not swapped.
 */
import { limitMessage } from "./decodePitchFile.ts";

export const SHIFT_TIMEOUT_MS = 20_000;
export const SEMITONE_MIN = -12;
export const SEMITONE_MAX = 12;
const EXTRA_SEC = 2.5;
const TIMEOUT_MESSAGE = "Pitch shift timed out in this browser. Try again, or use a shorter file.";

export interface ShiftSchedule {
  output: 0;
  input: 0;
  active: true;
  rate: 1;
  semitones: number;
}

export function shiftSchedule(semitones: number): ShiftSchedule {
  if (!Number.isInteger(semitones) || semitones < SEMITONE_MIN || semitones > SEMITONE_MAX) {
    throw new Error("Semitones must be a whole number from -12 to +12.");
  }
  return { output: 0, input: 0, active: true, rate: 1, semitones };
}

export function rmsSlice(buf: Float32Array, start: number, len: number): number {
  const n = Math.min(len, buf.length - start);
  if (n <= 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += buf[start + i] * buf[start + i];
  return Math.sqrt(sum / n);
}

/** First window whose energy clears a fraction of the peak. Used to skip render onset silence. */
export function findOnset(buf: Float32Array, sampleRate: number, threshold = 0.0008): number {
  const hop = Math.max(1, Math.floor(sampleRate * 0.005));
  const win = Math.max(hop, Math.floor(sampleRate * 0.02));
  let peak = 0;
  let peakAt = 0;
  const scores: [number, number][] = [];
  for (let i = 0; i + win <= buf.length; i += hop) {
    const r = rmsSlice(buf, i, win);
    scores.push([i, r]);
    if (r > peak) {
      peak = r;
      peakAt = i;
    }
  }
  const gate = Math.max(threshold, peak * 0.15);
  for (const [i, r] of scores) {
    if (r >= gate) return i;
  }
  return peakAt;
}

export function takeFromOnset(data: Float32Array, onset: number, frames: number): Float32Array {
  const slice = new Float32Array(frames);
  const available = Math.max(0, data.length - onset);
  if (available > 0) slice.set(data.subarray(onset, onset + Math.min(frames, available)));
  return slice;
}

export interface StretchLike {
  connect(destination: unknown): void;
  disconnect?(): void;
  addBuffers(buffers: Float32Array[]): Promise<unknown>;
  schedule(change: ShiftSchedule): void;
  start(when: number): void;
  latency?(): number;
}

export interface RenderedBuffer {
  getChannelData(channel: number): Float32Array;
}

export interface OfflineLike {
  destination: unknown;
  startRendering(): Promise<RenderedBuffer>;
}

export interface ShiftOptions {
  OfflineAudioContext?: new (channels: number, length: number, sampleRate: number) => OfflineLike;
  createStretch?: (ctx: OfflineLike, channelCount: number) => Promise<StretchLike>;
  timeoutMs?: number;
}

export interface ShiftResult {
  channels: Float32Array[];
  sampleRate: number;
  durationSec: number;
  inputDurationSec: number;
  semitones: number;
  keptDuration: true;
  onsetSec: number;
  reportedLatencySec: number;
  outputRms: number;
}

async function defaultCreateStretch(ctx: OfflineLike, channelCount: number): Promise<StretchLike> {
  const mod = await import("signalsmith-stretch");
  const node = await mod.default(ctx as unknown as BaseAudioContext, {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [channelCount],
  });
  return node as unknown as StretchLike;
}

function withTimeout<T>(work: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(TIMEOUT_MESSAGE)), timeoutMs);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export async function shiftPitchKeepDuration(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number,
  options: ShiftOptions = {},
): Promise<ShiftResult> {
  if (!channels?.length) throw new Error("no audio");
  const schedule = shiftSchedule(semitones);
  const channelCount = channels.length;
  const frames = channels[0].length;
  if (frames < 1 || sampleRate < 1) throw new Error("empty audio");
  for (const channel of channels) if (channel.length !== frames) throw new Error("channel length mismatch");
  const duration = frames / sampleRate;
  const limited = limitMessage(0, duration);
  if (limited) throw new Error(limited);
  const OfflineCtor = options.OfflineAudioContext ?? (globalThis.OfflineAudioContext as unknown as ShiftOptions["OfflineAudioContext"]);
  if (typeof OfflineCtor !== "function") throw new Error("OfflineAudioContext is not available in this browser.");

  const renderFrames = Math.ceil((duration + EXTRA_SEC) * sampleRate);
  const ctx = new OfflineCtor(channelCount, renderFrames, sampleRate);
  const create = options.createStretch ?? defaultCreateStretch;
  const stretch = await create(ctx, channelCount);
  const copies = channels.map((channel) => Float32Array.from(channel));
  await stretch.addBuffers(copies);
  stretch.connect(ctx.destination);
  const reportedLatency = typeof stretch.latency === "function" ? Number(stretch.latency()) || 0 : 0;
  stretch.schedule(schedule);
  stretch.start(0);
  const rendered = await withTimeout(ctx.startRendering(), options.timeoutMs ?? SHIFT_TIMEOUT_MS);
  const first = rendered.getChannelData(0);
  const onset = findOnset(first, sampleRate);
  const out: Float32Array[] = [];
  for (let c = 0; c < channelCount; c++) out.push(takeFromOnset(rendered.getChannelData(c), onset, frames));
  if (typeof stretch.disconnect === "function") {
    try {
      stretch.disconnect();
    } catch {
      /* already disconnected */
    }
  }
  return {
    channels: out,
    sampleRate,
    durationSec: frames / sampleRate,
    inputDurationSec: duration,
    semitones,
    keptDuration: true,
    onsetSec: onset / sampleRate,
    reportedLatencySec: reportedLatency,
    outputRms: rmsSlice(out[0], 0, out[0].length),
  };
}
