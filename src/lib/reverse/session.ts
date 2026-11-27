/** State machine for the local reverse-audio tool. Playback and files stay outside. */

export type ReversePhase = "idle" | "preparing" | "recording" | "processing" | "ready";

export type ReverseError =
  | "empty-file"
  | "unsupported"
  | "not-pcm16"
  | "prepare"
  | "playback"
  | "mic-denied"
  | "mic-not-found"
  | "mic-unsupported"
  | "mic-busy"
  | "mic-insecure"
  | "mic-constrained";

export interface ReverseSession {
  phase: ReversePhase;
  hasClip: boolean;
  error: ReverseError | null;
}

export type ReverseEvent =
  | { type: "record" }
  | { type: "mic-opened" }
  | { type: "mic-failed"; error: ReverseError }
  | { type: "record-stop" }
  | { type: "import-start" }
  | { type: "clip-ready" }
  | { type: "clip-failed"; error: ReverseError }
  | { type: "empty-file" }
  | { type: "clear" }
  | { type: "playback-failed" };

export interface ReverseControls {
  playOriginal: boolean;
  playReversed: boolean;
  saveOriginal: boolean;
  saveReversed: boolean;
  share: boolean;
  record: boolean;
  chooseFile: boolean;
  clear: boolean;
}

export function initialReverse(): ReverseSession {
  return { phase: "idle", hasClip: false, error: null };
}

function withClip(session: ReverseSession, error: ReverseError): ReverseSession {
  return { phase: session.hasClip ? "ready" : "idle", hasClip: session.hasClip, error };
}

export function reduceReverse(session: ReverseSession, event: ReverseEvent): ReverseSession {
  switch (event.type) {
    case "record":
      if (session.phase === "recording" || session.phase === "preparing" || session.phase === "processing") return session;
      return { ...session, phase: "preparing", error: null };
    case "mic-opened":
      return session.phase === "preparing" ? { ...session, phase: "recording", error: null } : session;
    case "mic-failed":
      return withClip(session, event.error);
    case "record-stop":
      return session.phase === "recording" ? { ...session, phase: "processing", error: null } : session;
    case "import-start":
      if (session.phase === "preparing" || session.phase === "recording") return session;
      return { ...session, phase: "processing", error: null };
    case "clip-ready":
      return { phase: "ready", hasClip: true, error: null };
    case "clip-failed":
      return withClip(session, event.error);
    case "empty-file":
      return { ...session, error: "empty-file" };
    case "clear":
      return initialReverse();
    case "playback-failed":
      return { ...session, error: "playback" };
    default:
      return session;
  }
}

/** Play and save stay off until a clip is ready. Share follows the same gate. */
export function reverseControls(session: ReverseSession): ReverseControls {
  const ready = session.phase === "ready" && session.hasClip;
  return {
    playOriginal: ready,
    playReversed: ready,
    saveOriginal: ready,
    saveReversed: ready,
    share: ready,
    record: session.phase === "idle" || session.phase === "ready" || session.phase === "recording",
    chooseFile: session.phase === "idle" || session.phase === "ready",
    clear: ready,
  };
}

export function reverseStatus(session: ReverseSession): string {
  if (session.phase === "preparing") return "Preparing recording…";
  if (session.phase === "recording") return "Recording. Choose Stop recording when you are done.";
  if (session.phase === "processing") return "Preparing the clip…";
  if (session.phase === "ready") return "Clip ready.";
  return "No clip is loaded yet. Record or choose a file to begin.";
}

export function reverseErrorText(error: ReverseError): string {
  switch (error) {
    case "empty-file":
      return "Choose an audio file to continue.";
    case "unsupported":
      return "That file type could not be used in this browser.";
    case "not-pcm16":
      return "That WAV is not 16-bit PCM. This page reads 16-bit PCM WAV directly.";
    case "prepare":
      return "The clip could not be prepared. Try again, or use a different sound.";
    case "playback":
      return "Playback could not start. Try again.";
    case "mic-denied":
      return "This page cannot use the microphone until access is allowed in the browser settings.";
    case "mic-not-found":
      return "No microphone was found on this device.";
    case "mic-unsupported":
      return "This browser cannot record on this page. Try an up-to-date browser.";
    case "mic-busy":
      return "The microphone could not be opened. It may be in use by another app. No recording was made.";
    case "mic-insecure":
      return "Recording needs a secure page (https). This page cannot use the microphone from an insecure address.";
    case "mic-constrained":
      return "This browser would not open the microphone without echo cancellation, noise suppression, or automatic gain. No recording was made.";
  }
}
