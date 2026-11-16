/** pitchy (McLeod / NSDF) on a 4096-sample window (PRD TC-6/TC-7). */
import { PitchDetector } from "pitchy";
import { DETECTION } from "../lib/config.ts";

export interface RawFrame {
  rms: number;
  freq: number;
  clarity: number;
}

export function rmsOf(buf: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  return Math.sqrt(sum / buf.length);
}

export interface Detector {
  read(): RawFrame;
  visual: AnalyserNode;
  dispose(): void;
}

export function createDetector(ctx: AudioContext, stream: MediaStream, smoothing: number): Detector {
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = DETECTION.bufferSize;
  const visual = ctx.createAnalyser();
  visual.fftSize = DETECTION.visualFftSize;
  visual.smoothingTimeConstant = smoothing;
  source.connect(analyser);
  source.connect(visual);
  const detector = PitchDetector.forFloat32Array(analyser.fftSize);
  const buf = new Float32Array(analyser.fftSize);
  return {
    visual,
    read() {
      analyser.getFloatTimeDomainData(buf);
      const rms = rmsOf(buf);
      if (rms < DETECTION.minRms) return { rms, freq: 0, clarity: 0 };
      const [freq, clarity] = detector.findPitch(buf, ctx.sampleRate);
      return { rms, freq: freq || 0, clarity: clarity || 0 };
    },
    dispose() {
      try {
        source.disconnect();
        analyser.disconnect();
        visual.disconnect();
      } catch {
        /* already disconnected */
      }
    },
  };
}
