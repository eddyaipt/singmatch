/**
 * Microphone capture for the reverse tools.
 * Requests echo cancellation, noise suppression, and automatic gain all off.
 * There is no fallback that turns those processors back on.
 * Capture is one channel of PCM. It does not use MediaRecorder and it does not upload.
 */
import { floatsToClip, WavError, type PcmClip } from "./wav.ts";

export const REVERSE_MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
};

export type MicFailure = "denied" | "not-found" | "unsupported" | "busy" | "insecure" | "constrained" | "failed";

export type ProcessingReport = "off" | "on" | "unknown";

export function classifyReverseMicError(err: unknown, insecure = false): MicFailure {
  const name = err && typeof err === "object" && "name" in err ? String((err as { name: string }).name) : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") return "denied";
  if (name === "SecurityError") return insecure ? "insecure" : "denied";
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return "not-found";
  if (name === "OverconstrainedError") return "constrained";
  if (name === "NotReadableError") return "busy";
  if (name === "NotSupportedError") return "unsupported";
  return "failed";
}

export function processingReport(track: MediaStreamTrack | undefined): ProcessingReport {
  if (!track || typeof track.getSettings !== "function") return "unknown";
  const settings = track.getSettings();
  const values = [settings.echoCancellation, settings.noiseSuppression, settings.autoGainControl];
  if (values.some((value) => value === true)) return "on";
  if (values.every((value) => value === false)) return "off";
  return "unknown";
}

export function processingNote(report: ProcessingReport): string {
  if (report === "on") return "This browser reported that echo cancellation, noise suppression, or automatic gain is still on. The take is not an unprocessed microphone signal.";
  if (report === "unknown") return "This browser did not report whether echo cancellation, noise suppression, or automatic gain is off.";
  return "This browser reported echo cancellation, noise suppression, and automatic gain as off.";
}

export async function openReverseMic(): Promise<{ ok: true; stream: MediaStream; processing: ProcessingReport } | { ok: false; error: MicFailure }> {
  const insecure = typeof window !== "undefined" && window.isSecureContext === false;
  if (insecure) return { ok: false, error: "insecure" };
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return { ok: false, error: "unsupported" };
  try {
    const stream = await navigator.mediaDevices.getUserMedia(REVERSE_MIC_CONSTRAINTS);
    const track = stream.getAudioTracks()[0];
    if (!track) {
      stream.getTracks().forEach((item) => item.stop());
      return { ok: false, error: "not-found" };
    }
    return { ok: true, stream, processing: processingReport(track) };
  } catch (err) {
    return { ok: false, error: classifyReverseMicError(err, insecure) };
  }
}

export function micErrorCode(error: MicFailure): "mic-denied" | "mic-not-found" | "mic-unsupported" | "mic-busy" | "mic-insecure" | "mic-constrained" | "prepare" {
  switch (error) {
    case "denied":
      return "mic-denied";
    case "not-found":
      return "mic-not-found";
    case "unsupported":
      return "mic-unsupported";
    case "busy":
      return "mic-busy";
    case "insecure":
      return "mic-insecure";
    case "constrained":
      return "mic-constrained";
    default:
      return "prepare";
  }
}

/** One-channel PCM recorder. The mute node keeps the processor running without playing the mic back. */
export class PcmRecorder {
  private chunks: Float32Array[] = [];
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private mute: GainNode | null = null;

  constructor(
    private ctx: AudioContext,
    private stream: MediaStream,
  ) {}

  start(): void {
    this.source = this.ctx.createMediaStreamSource(this.stream);
    this.processor = this.ctx.createScriptProcessor(4096, 1, 1);
    this.processor.onaudioprocess = (event) => {
      this.chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
    };
    this.mute = this.ctx.createGain();
    this.mute.gain.value = 0;
    this.source.connect(this.processor);
    this.processor.connect(this.mute);
    this.mute.connect(this.ctx.destination);
  }

  /** Stop the graph and return the take. Throws if no samples were captured. Does not change the level. */
  finish(): PcmClip {
    this.processor?.disconnect();
    this.source?.disconnect();
    this.mute?.disconnect();
    this.stream.getTracks().forEach((track) => track.stop());
    const frames = this.chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    if (frames < 1) throw new WavError("empty", "empty recording");
    const merged = new Float32Array(frames);
    let cursor = 0;
    for (const chunk of this.chunks) {
      merged.set(chunk, cursor);
      cursor += chunk.length;
    }
    this.chunks = [];
    return floatsToClip([merged], this.ctx.sampleRate, "recording");
  }
}
