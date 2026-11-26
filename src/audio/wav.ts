/**
 * 16-bit PCM WAV read/write and a pure per-channel time reverse.
 * y[c][i] = x[c][N-1-i]. Channel count, sample rate, and sample values are unchanged.
 * This path does not peak-normalize and does not pass samples through floats.
 */

export type ClipOrigin = "wav-pcm" | "browser-decode" | "recording" | "synth";

export interface PcmClip {
  sampleRate: number;
  channels: Int16Array[];
  origin: ClipOrigin;
}

export type WavFailure = "empty" | "not-wav" | "not-pcm16" | "bad";

export class WavError extends Error {
  constructor(readonly code: WavFailure, message: string) {
    super(message);
    this.name = "WavError";
  }
}

export function reverseChannel(input: Int16Array): Int16Array {
  const out = new Int16Array(input.length);
  const last = input.length - 1;
  for (let i = 0; i < input.length; i++) out[i] = input[last - i];
  return out;
}

/** Pure per-channel reverse. Does not scale samples. */
export function reverseClip(clip: PcmClip): PcmClip {
  return {
    sampleRate: clip.sampleRate,
    origin: clip.origin,
    channels: clip.channels.map(reverseChannel),
  };
}

function fourCC(view: DataView, offset: number): string {
  return String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
}

export function looksLikeWav(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 12) return false;
  return (
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "RIFF" &&
    String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === "WAVE"
  );
}

/** Read interleaved 16-bit PCM. Rejects float, 24-bit, and empty files. */
export function decodeWavPcm16(bytes: Uint8Array, origin: ClipOrigin = "wav-pcm"): PcmClip {
  if (!looksLikeWav(bytes)) throw new WavError("not-wav", "not a WAV");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 12;
  let audioFormat = 0;
  let channelCount = 0;
  let sampleRate = 0;
  let bits = 0;
  let dataOffset = -1;
  let dataBytes = 0;
  while (offset + 8 <= bytes.byteLength) {
    const id = fourCC(view, offset);
    const size = view.getUint32(offset + 4, true);
    const start = offset + 8;
    if (size < 0 || start + size > bytes.byteLength) throw new WavError("bad", "chunk exceeds file");
    if (id === "fmt ") {
      if (size < 16) throw new WavError("bad", "short fmt");
      audioFormat = view.getUint16(start, true);
      channelCount = view.getUint16(start + 2, true);
      sampleRate = view.getUint32(start + 4, true);
      bits = view.getUint16(start + 14, true);
      if (audioFormat === 65534 && size >= 40) audioFormat = view.getUint16(start + 24, true);
    } else if (id === "data" && dataOffset < 0) {
      dataOffset = start;
      dataBytes = size;
    }
    offset = start + size + (size % 2);
  }
  if (audioFormat !== 1 || bits !== 16) throw new WavError("not-pcm16", "not 16-bit PCM");
  if (channelCount < 1 || sampleRate < 1 || dataOffset < 0) throw new WavError("bad", "missing data");
  const frameBytes = channelCount * 2;
  if (dataBytes % frameBytes !== 0) throw new WavError("bad", "uneven data");
  const frames = dataBytes / frameBytes;
  if (frames === 0) throw new WavError("empty", "empty wav");
  const channels: Int16Array[] = [];
  for (let c = 0; c < channelCount; c++) channels.push(new Int16Array(frames));
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channelCount; c++) channels[c][i] = view.getInt16(dataOffset + i * frameBytes + c * 2, true);
  }
  return { sampleRate, channels, origin };
}

/** Write a canonical 16-bit PCM WAV. Sample values are copied, not scaled. */
export function encodeWavPcm16(clip: PcmClip): Uint8Array {
  const channelCount = clip.channels.length;
  if (channelCount < 1 || clip.sampleRate < 1) throw new WavError("bad", "empty clip");
  const frames = clip.channels[0].length;
  if (frames < 1) throw new WavError("empty", "empty clip");
  for (const channel of clip.channels) if (channel.length !== frames) throw new WavError("bad", "channel length mismatch");
  const dataBytes = frames * channelCount * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const write = (at: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(at + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channelCount, true);
  view.setUint32(24, clip.sampleRate, true);
  view.setUint32(28, clip.sampleRate * channelCount * 2, true);
  view.setUint16(32, channelCount * 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, dataBytes, true);
  let cursor = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channelCount; c++) {
      view.setInt16(cursor, clip.channels[c][i], true);
      cursor += 2;
    }
  }
  return new Uint8Array(buffer);
}

/** Quantize a float sample to int16. No peak normalization: full scale stays full scale, quiet stays quiet. */
export function floatToInt16(sample: number): number {
  const x = sample < -1 ? -1 : sample > 1 ? 1 : sample;
  return x < 0 ? Math.round(x * 32768) : Math.round(x * 32767);
}

export function floatsToClip(channels: Float32Array[], sampleRate: number, origin: ClipOrigin): PcmClip {
  if (channels.length < 1 || sampleRate < 1) throw new WavError("bad", "empty audio");
  const frames = channels[0].length;
  if (frames < 1) throw new WavError("empty", "empty audio");
  const out = channels.map((channel) => {
    if (channel.length !== frames) throw new WavError("bad", "channel length mismatch");
    const samples = new Int16Array(frames);
    for (let i = 0; i < frames; i++) samples[i] = floatToInt16(channel[i]);
    return samples;
  });
  return { sampleRate, channels: out, origin };
}
