/**
 * File import for the reverse tool.
 * 16-bit PCM WAV stays on the integer path. Other bytes may be handed to a browser decoder.
 */
import { decodeWavPcm16, floatsToClip, looksLikeWav, WavError, type PcmClip } from "../../audio/wav.ts";
import type { ReverseError } from "./session.ts";

export interface DecodedBuffer {
  sampleRate: number;
  numberOfChannels: number;
  length: number;
  getChannelData(channel: number): Float32Array;
}

export interface AudioFileLike {
  name: string;
  size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export type LoadFileResult = { ok: true; clip: PcmClip } | { ok: false; error: ReverseError };

export async function readAudioFile(file: AudioFileLike, decode?: (bytes: ArrayBuffer) => Promise<DecodedBuffer | null>): Promise<LoadFileResult> {
  if (!file || file.size <= 0) return { ok: false, error: "empty-file" };
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    return { ok: false, error: "prepare" };
  }
  if (bytes.byteLength === 0) return { ok: false, error: "empty-file" };
  if (looksLikeWav(bytes)) {
    try {
      return { ok: true, clip: decodeWavPcm16(bytes, "wav-pcm") };
    } catch (err) {
      if (err instanceof WavError && err.code === "empty") return { ok: false, error: "empty-file" };
      if (err instanceof WavError && err.code === "not-pcm16") return { ok: false, error: "not-pcm16" };
      if (err instanceof WavError && err.code === "not-wav") return { ok: false, error: "unsupported" };
      return { ok: false, error: "prepare" };
    }
  }
  if (!decode) return { ok: false, error: "unsupported" };
  try {
    const audio = await decode(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    if (!audio || audio.length < 1 || audio.numberOfChannels < 1 || audio.sampleRate < 1) return { ok: false, error: "unsupported" };
    const channels: Float32Array[] = [];
    for (let c = 0; c < audio.numberOfChannels; c++) channels.push(audio.getChannelData(c));
    return { ok: true, clip: floatsToClip(channels, audio.sampleRate, "browser-decode") };
  } catch {
    return { ok: false, error: "unsupported" };
  }
}
