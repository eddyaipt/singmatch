/**
 * Pitch detector (file → note / Hz / cents) and pitch shifter (duration kept, WAV export).
 * The stretch library needs OfflineAudioContext, so the shift test drives that path with a fake context.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzePitch } from "../src/audio/analyzeFile.ts";
import { decodePitchFile, int16ChannelsToFloat, MAX_FILE_BYTES } from "../src/audio/decodePitchFile.ts";
import { findOnset, SHIFT_TIMEOUT_MS, shiftPitchKeepDuration, shiftSchedule, takeFromOnset, type OfflineLike, type RenderedBuffer, type StretchLike } from "../src/audio/shiftPitch.ts";
import { decodeWavPcm16, encodeWavPcm16, floatsToClip, looksLikeWav } from "../src/audio/wav.ts";
import { contentDate, renderPage } from "../src/lib/render.ts";
import { formatCentsMeter, formatHz } from "../src/lib/notes.ts";
import { SAMPLE_A4_NAME, SAMPLE_A4_URL } from "../src/lib/pitch/sampleFile.ts";

const root = path.resolve(__dirname, "..");

function loadWav(name: string): { channels: Float32Array[]; sampleRate: number } {
  const bytes = new Uint8Array(fs.readFileSync(path.join(root, "tests/fixtures/pitch", name)));
  const pcm = decodeWavPcm16(bytes);
  return { channels: int16ChannelsToFloat(pcm.channels), sampleRate: pcm.sampleRate };
}

describe("pitch detector file analysis", () => {
  it("reads the shipped 1-second A4 sample as A4, about 440.0 Hz and 0.0 cents", () => {
    const shipped = path.join(root, "public/testdata", SAMPLE_A4_NAME);
    expect(SAMPLE_A4_URL).toBe(`/testdata/${SAMPLE_A4_NAME}`);
    expect(fs.existsSync(shipped)).toBe(true);
    const { channels, sampleRate } = loadWav(SAMPLE_A4_NAME);
    expect(sampleRate).toBe(44100);
    expect(channels).toHaveLength(1);
    expect(channels[0]).toHaveLength(44100);
    const analysis = analyzePitch(channels, sampleRate);
    expect(analysis.summary.note).toBe("A4");
    expect(analysis.summary.freq).toBeCloseTo(440, 1);
    expect(analysis.summary.cents).toBeCloseTo(0, 1);
    expect(formatHz(analysis.summary.freq)).toBe("440.0");
    expect(formatCentsMeter(analysis.summary.cents ?? Number.NaN)).toBe("0.0");
    expect(analysis.summary.validFrames).toBeGreaterThan(0);
  });

  it("reads the C4 fixture as C4 and treats the A4+E5 chord as one pitch", () => {
    const c4wav = loadWav("c4-261hz-1s-44100-mono.wav");
    const c4 = analyzePitch(c4wav.channels, c4wav.sampleRate);
    expect(c4.summary.note).toBe("C4");
    expect(c4.summary.freq).toBeCloseTo(261.6256, 0);
    const chordWav = loadWav("a4-e5-chord-1s-44100-mono.wav");
    const chord = analyzePitch(chordWav.channels, chordWav.sampleRate);
    expect(chord.summary.note).toBe("A3");
    expect(chord.summary.freq).toBeCloseTo(219.8, 0);
    expect(chord.summary.note).not.toContain("E5");
  });

  it("reads 16-bit PCM WAV directly and refuses an oversized file before decoding", async () => {
    const bytes = fs.readFileSync(path.join(root, "public/testdata", SAMPLE_A4_NAME));
    const decoded = await decodePitchFile({
      name: SAMPLE_A4_NAME,
      size: bytes.byteLength,
      arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    });
    expect(decoded.origin).toBe("wav-pcm16");
    expect(decoded.durationSec).toBeCloseTo(1, 3);
    expect(analyzePitch(decoded.channels, decoded.sampleRate).summary.note).toBe("A4");
    let read = false;
    await expect(
      decodePitchFile({
        name: "too-big.wav",
        size: MAX_FILE_BYTES + 1,
        arrayBuffer: async () => {
          read = true;
          return new ArrayBuffer(0);
        },
      }),
    ).rejects.toThrow(/20 MB/);
    expect(read).toBe(false);
    await expect(
      decodePitchFile({
        name: "notes.txt",
        size: 4,
        arrayBuffer: async () => new TextEncoder().encode("nope").buffer,
      }),
    ).rejects.toThrow(/could not be decoded/);
  });
});

describe("pitch shifter duration and WAV export", () => {
  it("schedules semitones with rate 1 inside -12 to +12", () => {
    expect(shiftSchedule(12)).toEqual({ output: 0, input: 0, active: true, rate: 1, semitones: 12 });
    expect(shiftSchedule(-12).rate).toBe(1);
    expect(() => shiftSchedule(13)).toThrow(/-12 to \+12/);
    expect(() => shiftSchedule(1.5)).toThrow(/-12 to \+12/);
    const src = fs.readFileSync(path.join(root, "src/audio/shiftPitch.ts"), "utf8");
    expect(src).not.toMatch(/playbackRate|rubberband|soundtouch/i);
    expect(src).toContain("rate: 1");
    expect(SHIFT_TIMEOUT_MS).toBe(20_000);
  });

  it("keeps the input frame count after a shift and exports 16-bit PCM WAV", async () => {
    const frames = 200;
    const sampleRate = 1000;
    const input = [new Float32Array(frames)];
    for (let i = 0; i < frames; i++) input[0][i] = Math.sin((2 * Math.PI * 40 * i) / sampleRate) * 0.4;
    let renderLength = 0;
    const scheduled: unknown[] = [];
    let connected: unknown = null;
    class FakeOffline implements OfflineLike {
      destination = { name: "destination" };
      constructor(_channels: number, length: number, _rate: number) {
        renderLength = length;
      }
      startRendering(): Promise<RenderedBuffer> {
        const data = new Float32Array(renderLength);
        data.set(input[0], 80);
        return Promise.resolve({ getChannelData: () => data });
      }
    }
    const stretch: StretchLike = {
      connect(destination) {
        connected = destination;
      },
      async addBuffers() {
        return 0;
      },
      schedule(change) {
        scheduled.push(change);
      },
      start() {},
      latency() {
        return 0.02;
      },
    };
    const shifted = await shiftPitchKeepDuration(input, sampleRate, 12, {
      OfflineAudioContext: FakeOffline,
      createStretch: async () => stretch,
    });
    expect(connected).toEqual({ name: "destination" });
    expect(scheduled).toEqual([{ output: 0, input: 0, active: true, rate: 1, semitones: 12 }]);
    expect(renderLength).toBeGreaterThan(frames);
    expect(shifted.channels[0]).toHaveLength(frames);
    expect(shifted.durationSec).toBeCloseTo(input[0].length / sampleRate, 6);
    expect(shifted.keptDuration).toBe(true);
    expect(shifted.semitones).toBe(12);
    expect(shifted.outputRms).toBeGreaterThan(0.05);
    const clip = floatsToClip(shifted.channels, shifted.sampleRate, "browser-decode");
    const wav = encodeWavPcm16(clip);
    expect(looksLikeWav(wav)).toBe(true);
    const back = decodeWavPcm16(wav);
    expect(back.sampleRate).toBe(sampleRate);
    expect(back.channels[0]).toHaveLength(frames);
    expect(back.channels).toHaveLength(1);
  });

  it("stops a render that does not finish", async () => {
    class HungOffline implements OfflineLike {
      destination = {};
      constructor(_channels: number, _length: number, _rate: number) {}
      startRendering(): Promise<RenderedBuffer> {
        return new Promise(() => {});
      }
    }
    const stretch: StretchLike = {
      connect() {},
      async addBuffers() {
        return 0;
      },
      schedule() {},
      start() {},
    };
    await expect(
      shiftPitchKeepDuration([new Float32Array(32)], 8000, -5, {
        timeoutMs: 30,
        OfflineAudioContext: HungOffline,
        createStretch: async () => stretch,
      }),
    ).rejects.toThrow(/timed out in this browser/);
  });

  it("trims rendered audio back to the original length from the onset", () => {
    const rendered = new Float32Array(50);
    rendered[20] = 1;
    expect(findOnset(rendered, 1000)).toBeGreaterThanOrEqual(0);
    const slice = takeFromOnset(rendered, 20, 10);
    expect(slice).toHaveLength(10);
    expect(slice[0]).toBe(1);
  });
});

describe("pitch tool pages", () => {
  it("ships independent English documents with an empty readout and the A4 sample button", () => {
    const detector = renderPage("en", "pitch-detector");
    const shifter = renderPage("en", "pitch-shifter");
    expect(contentDate("pitch-detector")).toBe("2026-11-30");
    expect(contentDate("pitch-shifter")).toBe("2026-11-30");
    expect(detector).toContain('<link rel="canonical" href="https://singmatch.app/pitch-detector/" />');
    expect(shifter).toContain('<link rel="canonical" href="https://singmatch.app/pitch-shifter/" />');
    expect(detector).toContain('content="https://singmatch.app/pitch-detector/"');
    expect(shifter).toContain('content="https://singmatch.app/pitch-shifter/"');
    expect(detector).toContain('src="/src/pitchDetectorMain.ts"');
    expect(shifter).toContain('src="/src/pitchShifterMain.ts"');
    expect(detector).toContain("Frequency (Hz)");
    expect(detector).toContain(">Note<");
    expect(detector).toContain(">Cents<");
    expect(detector).toContain('id="det-hz">—');
    expect(detector).not.toContain('id="det-results" hidden');
    expect(detector).toContain("Try a 1-second A4 sample (440 Hz)");
    expect(detector).toContain("one pitch at a time");
    expect(detector).toContain("This page does not use a microphone.");
    expect(shifter).toContain("Try a 1-second A4 sample (440 Hz)");
    expect(shifter).toContain('id="sh-process" disabled');
    expect(shifter).toContain('id="sh-preview" disabled');
    expect(shifter).toContain('id="sh-download" disabled');
    expect(shifter).toContain('min="-12" max="12"');
    expect(shifter).toContain("Download WAV");
    expect(shifter).toContain("length of the clip stays the same");
    expect(shifter).not.toContain('id="sh-sample" disabled');
    for (const html of [detector, shifter]) {
      expect(html).not.toMatch(/never uploaded|stays on your device|does not upload|Start listening|getUserMedia|MediaRecorder|Download MP3|Download AAC/i);
      expect(html).not.toContain("noindex");
      expect(html).toContain('href="/pitch-detector/"');
      expect(html).toContain('href="/pitch-shifter/"');
    }
    const home = renderPage("en", "home");
    expect(home).toContain('src="/src/main.ts"');
    expect(home).not.toContain("pitchDetectorMain");
    expect(home).not.toContain("pitchShifterMain");
    const listening = home.slice(home.indexOf("Listening tools:"), home.indexOf("Other tools:"));
    expect(listening).not.toContain("Pitch Detector");
    expect(listening).not.toContain("Pitch Shifter");
    expect(home).toContain('href="/pitch-detector/">Pitch Detector</a>');
    expect(home).toContain('href="/pitch-shifter/">Pitch Shifter</a>');
    const privacyHtml = renderPage("en", "privacy");
    const termsHtml = renderPage("en", "terms");
    const privacyMain = privacyHtml.slice(privacyHtml.indexOf("<main"), privacyHtml.indexOf("</main>"));
    const termsMain = termsHtml.slice(termsHtml.indexOf("<main"), termsHtml.indexOf("</main>"));
    expect(privacyMain).not.toContain("pitch-detector");
    expect(privacyMain).not.toContain("signalsmith");
    expect(termsMain).not.toContain("pitch-shifter");
    expect(termsMain).not.toContain("signalsmith");
    const licenses = renderPage("en", "licenses");
    expect(licenses).toContain("signalsmith-stretch 1.3.2 — MIT");
    expect(licenses).toContain("Copyright (c) 2022 Geraint Luff / Signalsmith Audio Ltd.");
    expect(licenses).toContain('datetime="2026-11-22"');
  });
});
