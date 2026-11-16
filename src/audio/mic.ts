/**
 * Microphone access (PRD TC-5, P1, P-E1…P-E5).
 * Strict constraints first (echoCancellation / noiseSuppression / autoGainControl all false),
 * then fall back to {audio:true}. The actual settings are reported (processingOff).
 * No MediaRecorder, nothing is recorded or uploaded (TC-2).
 */
import { UI } from "../lib/config.ts";
import type { MicErrorKind } from "../lib/practice.ts";

export const STRICT_CONSTRAINTS: MediaStreamConstraints = {
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
};

export type ProcessingOff = "all" | "partial" | "none" | "unknown";

export type MicOutcome =
  | { ok: true; stream: MediaStream; processingOff: ProcessingOff; usedFallback: boolean }
  | { ok: false; error: MicErrorKind };

export function audioContextCtor(): typeof AudioContext | null {
  const w = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** Checks that do not need a permission prompt. */
export function preflight(): MicErrorKind | null {
  if (typeof window !== "undefined" && window.isSecureContext === false) return "insecure";
  if (!navigator.mediaDevices?.getUserMedia) return "no-getusermedia";
  if (!audioContextCtor()) return "no-audiocontext";
  return null;
}

export function classifyMicError(err: unknown): MicErrorKind {
  const name = err && typeof err === "object" && "name" in err ? String((err as { name: string }).name) : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") return "denied";
  if (name === "SecurityError") return window.isSecureContext === false ? "insecure" : "denied";
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") return "no-device";
  return "failed"; // NotReadableError (busy), AbortError, unknown
}

export function processingOffOf(track: MediaStreamTrack | undefined): ProcessingOff {
  if (!track || typeof track.getSettings !== "function") return "unknown";
  const s = track.getSettings() as MediaTrackSettings;
  const vals = [s.echoCancellation, s.noiseSuppression, s.autoGainControl];
  if (vals.every((v) => v === undefined)) return "unknown";
  const off = vals.filter((v) => v === false).length;
  if (off === 3) return "all";
  return off === 0 ? "none" : "partial";
}

/**
 * Opens the mic. `onHung` fires once if the permission prompt is still open after
 * UI.micPromptHungMs — the request keeps waiting (the user may still answer).
 */
export async function openMic(onHung?: () => void): Promise<MicOutcome> {
  const pre = preflight();
  if (pre) return { ok: false, error: pre };
  const timer = onHung ? window.setTimeout(onHung, UI.micPromptHungMs) : 0;
  try {
    let stream: MediaStream;
    let usedFallback = false;
    try {
      stream = await navigator.mediaDevices.getUserMedia(STRICT_CONSTRAINTS);
    } catch (err) {
      const kind = classifyMicError(err);
      if (kind === "denied" || kind === "insecure") return { ok: false, error: kind };
      usedFallback = true;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    const track = stream.getAudioTracks()[0];
    if (!track) {
      stopStream(stream);
      return { ok: false, error: "no-device" };
    }
    return { ok: true, stream, processingOff: processingOffOf(track), usedFallback };
  } catch (err) {
    return { ok: false, error: classifyMicError(err) };
  } finally {
    if (timer) window.clearTimeout(timer);
  }
}

export function stopStream(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  for (const t of stream.getTracks()) t.stop();
}
