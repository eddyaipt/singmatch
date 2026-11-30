/**
 * Offline pitch reading for a decoded file.
 * Same pitchy 4.1.0 window and gates as the live tuner (buffer 4096, minRms 0.004,
 * minClarity 0.9, 50–2200 Hz), applied to a file buffer instead of a microphone stream.
 * The summary is the median of windows that pass those gates. One estimate per window:
 * a chord or noise can still produce a single confident note.
 */
import { PitchDetector } from "pitchy";
import { DETECTION } from "../lib/config.ts";
import { nearestNote, scientificName } from "../lib/notes.ts";

export const FILE_DETECT = {
  bufferSize: DETECTION.bufferSize,
  hopSize: 1024,
  minHz: DETECTION.minHz,
  maxHz: DETECTION.maxHz,
  minRms: DETECTION.minRms,
  minClarity: DETECTION.minClarity,
} as const;

export interface PitchFrame {
  timeSec: number;
  rms: number;
  freq: number;
  clarity: number;
  ok: boolean;
  note?: string;
  cents?: number;
  targetHz?: number;
}

export interface PitchSummary {
  freq: number;
  note: string | null;
  cents: number | null;
  targetHz: number | null;
  validFrames: number;
  totalWindows: number;
  durationSec: number;
}

export interface PitchAnalysis {
  frames: PitchFrame[];
  summary: PitchSummary;
  sampleRate: number;
  durationSec: number;
  channels: number;
}

export function mixToMono(channels: Float32Array[]): Float32Array {
  if (channels.length === 1) return channels[0];
  const frames = channels[0].length;
  const mono = new Float32Array(frames);
  const n = channels.length;
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let c = 0; c < n; c++) sum += channels[c][i];
    mono[i] = sum / n;
  }
  return mono;
}

export function rmsOf(buf: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  return Math.sqrt(sum / buf.length);
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function analyzePitch(channels: Float32Array[], sampleRate: number, config = FILE_DETECT): PitchAnalysis {
  const mono = mixToMono(channels);
  const { bufferSize, hopSize, minHz, maxHz, minRms, minClarity } = config;
  const detector = PitchDetector.forFloat32Array(bufferSize);
  const frame = new Float32Array(bufferSize);
  const frames: PitchFrame[] = [];
  const total = mono.length;
  for (let start = 0; start + bufferSize <= total; start += hopSize) {
    frame.set(mono.subarray(start, start + bufferSize));
    const rms = rmsOf(frame);
    const timeSec = start / sampleRate;
    if (rms < minRms) {
      frames.push({ timeSec, rms, freq: 0, clarity: 0, ok: false });
      continue;
    }
    const [freq, clarity] = detector.findPitch(frame, sampleRate);
    const f = freq || 0;
    const cl = clarity || 0;
    const ok = cl >= minClarity && f >= minHz && f <= maxHz;
    const rec: PitchFrame = { timeSec, rms, freq: f, clarity: cl, ok };
    if (ok) {
      const near = nearestNote(f);
      rec.note = scientificName(near.midi);
      rec.cents = near.cents;
      rec.targetHz = near.freq;
    }
    frames.push(rec);
  }
  const okFrames = frames.filter((item) => item.ok);
  const summaryFreq = median(okFrames.map((item) => item.freq));
  let summary: PitchSummary;
  if (summaryFreq) {
    const near = nearestNote(summaryFreq);
    summary = {
      freq: summaryFreq,
      note: scientificName(near.midi),
      cents: near.cents,
      targetHz: near.freq,
      validFrames: okFrames.length,
      totalWindows: frames.length,
      durationSec: total / sampleRate,
    };
  } else {
    summary = {
      freq: 0,
      note: null,
      cents: null,
      targetHz: null,
      validFrames: 0,
      totalWindows: frames.length,
      durationSec: total / sampleRate,
    };
  }
  return { frames, summary, sampleRate, durationSec: total / sampleRate, channels: channels.length };
}
