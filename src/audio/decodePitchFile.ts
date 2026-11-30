/**
 * File decode for the pitch tools.
 * 16-bit PCM WAV is read directly. Other bytes are handed to decodeAudioData.
 */
import { decodeWavPcm16, looksLikeWav, WavError } from "./wav.ts";

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_DURATION_SEC = 90;

export interface PitchFileLike {
  name: string;
  size: number;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export interface DecodedAudioBuffer {
  length: number;
  numberOfChannels: number;
  sampleRate: number;
  getChannelData(channel: number): Float32Array;
}

export interface PitchAudio {
  channels: Float32Array[];
  sampleRate: number;
  origin: "wav-pcm16" | "browser-decode";
  name: string;
  size: number;
  durationSec: number;
}

export function limitMessage(fileSize: number, durationSec: number): string | null {
  if (fileSize > MAX_FILE_BYTES) return "This page does not accept files larger than 20 MB.";
  if (durationSec > MAX_DURATION_SEC) return "This page does not accept clips longer than 90 seconds.";
  return null;
}

/** Match the 16-bit PCM scale used when writing a WAV back out. */
export function int16ToFloat(sample: number): number {
  return sample < 0 ? sample / 32768 : sample / 32767;
}

export function int16ChannelsToFloat(channels: Int16Array[]): Float32Array[] {
  return channels.map((channel) => {
    const out = new Float32Array(channel.length);
    for (let i = 0; i < channel.length; i++) out[i] = int16ToFloat(channel[i]);
    return out;
  });
}

export async function decodePitchFile(
  file: PitchFileLike,
  decodeBrowser?: (bytes: ArrayBuffer) => Promise<DecodedAudioBuffer | null>,
): Promise<PitchAudio> {
  if (!file || file.size <= 0) throw new Error("Choose an audio file to continue.");
  const sized = limitMessage(file.size, 0);
  if (sized) throw new Error(sized);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength === 0) throw new Error("That file is empty.");

  if (looksLikeWav(bytes)) {
    try {
      const wav = decodeWavPcm16(bytes);
      const channels = int16ChannelsToFloat(wav.channels);
      const durationSec = channels[0].length / wav.sampleRate;
      const limited = limitMessage(file.size, durationSec);
      if (limited) throw new Error(limited);
      return { channels, sampleRate: wav.sampleRate, origin: "wav-pcm16", name: file.name, size: file.size, durationSec };
    } catch (err) {
      if (err instanceof Error && /does not accept/.test(err.message)) throw err;
      if (!(err instanceof WavError)) throw err;
    }
  }

  if (!decodeBrowser) throw new Error("That file type could not be decoded in this browser.");
  let audio: DecodedAudioBuffer | null;
  try {
    audio = await decodeBrowser(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  } catch {
    throw new Error("That file type could not be decoded in this browser.");
  }
  if (!audio || audio.length < 1 || audio.numberOfChannels < 1 || audio.sampleRate < 1) {
    throw new Error("That file type could not be decoded in this browser.");
  }
  const durationSec = audio.length / audio.sampleRate;
  const limited = limitMessage(file.size, durationSec);
  if (limited) throw new Error(limited);
  const channels: Float32Array[] = [];
  for (let c = 0; c < audio.numberOfChannels; c++) channels.push(new Float32Array(audio.getChannelData(c)));
  return { channels, sampleRate: audio.sampleRate, origin: "browser-decode", name: file.name, size: file.size, durationSec };
}
