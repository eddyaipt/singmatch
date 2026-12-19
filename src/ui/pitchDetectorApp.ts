/**
 * File pitch detector. The readout is on screen before a file is chosen.
 * This page does not open a microphone.
 */
import { audioContextCtor } from "../audio/mic.ts";
import { analyzePitch, type PitchAnalysis } from "../audio/analyzeFile.ts";
import { decodePitchFile, type DecodedAudioBuffer } from "../audio/decodePitchFile.ts";
import { formatCentsMeter, formatHz } from "../lib/notes.ts";
import { loadSampleFile } from "../lib/pitch/sampleFile.ts";
import { track } from "../lib/track.ts";

function must<T extends HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
}

function browserDecode(ctx: AudioContext): (bytes: ArrayBuffer) => Promise<DecodedAudioBuffer> {
  return (bytes) => ctx.decodeAudioData(bytes.slice(0));
}

export function mountPitchDetector(root: ParentNode): void {
  const fileInput = must<HTMLInputElement>(root, "#det-file");
  const chooseBtn = must<HTMLButtonElement>(root, "#det-choose");
  const fileMeta = must<HTMLElement>(root, "#det-file-meta");
  const status = must<HTMLElement>(root, "#det-status");
  const hzEl = must<HTMLElement>(root, "#det-hz");
  const noteEl = must<HTMLElement>(root, "#det-note");
  const centsEl = must<HTMLElement>(root, "#det-cents");
  const rows = must<HTMLElement>(root, "#det-rows");
  const summaryMeta = must<HTMLElement>(root, "#det-summary");
  const frozenLabel = must<HTMLElement>(root, "#det-frozen");
  const freezeSummary = must<HTMLButtonElement>(root, "#det-freeze");
  const releaseBtn = must<HTMLButtonElement>(root, "#det-release");
  const clearBtn = must<HTMLButtonElement>(root, "#det-clear");
  const trySample = must<HTMLButtonElement>(root, "#det-sample");
  const emptyHint = must<HTMLElement>(root, "#det-empty");
  const readoutHelp = must<HTMLElement>(root, "#det-help");
  const tableWrap = must<HTMLElement>(root, "#det-table-wrap");

  let lastAnalysis: PitchAnalysis | null = null;
  let audioCtx: AudioContext | null = null;

  function ctx(): AudioContext {
    if (!audioCtx) {
      const Ctor = audioContextCtor();
      if (!Ctor) throw new Error("This browser has no Web Audio support for file analysis.");
      audioCtx = new Ctor();
    }
    return audioCtx;
  }

  function showReading(freq: number, note: string | null, cents: number | null, source: string): void {
    hzEl.textContent = freq ? formatHz(freq) : "—";
    noteEl.textContent = note || "—";
    centsEl.textContent = cents == null || Number.isNaN(cents) ? "—" : formatCentsMeter(cents);
    frozenLabel.textContent = source && source !== "median summary" ? `Frozen: ${source}` : source === "median summary" ? "Showing the median summary." : "";
    releaseBtn.disabled = !source || source === "median summary";
  }

  function showEmpty(isEmpty: boolean): void {
    emptyHint.hidden = !isEmpty;
    readoutHelp.hidden = isEmpty;
    tableWrap.hidden = isEmpty;
    freezeSummary.disabled = isEmpty;
  }

  function renderTable(analysis: PitchAnalysis): void {
    rows.replaceChildren();
    for (const [i, frame] of analysis.frames.entries()) {
      const tr = document.createElement("tr");
      tr.className = frame.ok ? "ok" : "bad";
      tr.dataset.index = String(i);
      const cells = [
        `${frame.timeSec.toFixed(3)}s`,
        frame.ok ? formatHz(frame.freq) : "—",
        frame.ok ? frame.note ?? "—" : "—",
        frame.ok && frame.cents != null ? formatCentsMeter(frame.cents) : "—",
        frame.clarity.toFixed(3),
      ];
      for (const value of cells) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
      }
      if (frame.ok) {
        tr.tabIndex = 0;
        tr.title = "Freeze this window";
      }
      rows.appendChild(tr);
    }
  }

  function freezeFrame(index: number): void {
    if (!lastAnalysis) return;
    const frame = lastAnalysis.frames[index];
    if (!frame?.ok || frame.cents == null) return;
    for (const row of rows.querySelectorAll("tr.pick")) row.classList.remove("pick");
    const tr = rows.querySelector<HTMLElement>(`tr[data-index="${index}"]`);
    tr?.classList.add("pick");
    showReading(frame.freq, frame.note ?? null, frame.cents, `window at ${frame.timeSec.toFixed(3)}s`);
  }

  rows.addEventListener("click", (event) => {
    const tr = (event.target as HTMLElement | null)?.closest("tr");
    if (!tr) return;
    freezeFrame(Number(tr.dataset.index));
  });
  rows.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const tr = (event.target as HTMLElement | null)?.closest("tr");
    if (!tr) return;
    event.preventDefault();
    freezeFrame(Number(tr.dataset.index));
  });

  freezeSummary.addEventListener("click", () => {
    if (!lastAnalysis?.summary.note || lastAnalysis.summary.cents == null) return;
    for (const row of rows.querySelectorAll("tr.pick")) row.classList.remove("pick");
    const summary = lastAnalysis.summary;
    showReading(summary.freq, summary.note, summary.cents, "median summary");
  });

  function resetDetector(): void {
    fileInput.value = "";
    lastAnalysis = null;
    rows.replaceChildren();
    showReading(0, null, null, "");
    summaryMeta.textContent = "";
    showEmpty(true);
    status.className = "rev-status";
    status.textContent = "";
    fileMeta.textContent =
      "Choose a local audio file to identify its pitch, or try the 1-second A4 sample (440 Hz). You will see a note name, frequency in Hertz, and cents when a reading is available.";
    clearBtn.disabled = true;
  }

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    lastAnalysis = null;
    showEmpty(true);
    showReading(0, null, null, "");
    summaryMeta.textContent = "";
    status.className = "rev-status";
    status.textContent = "";
    if (!file) {
      fileMeta.textContent = "No file selected.";
      return;
    }
    fileMeta.textContent = `${file.name} · ${(file.size / 1024).toFixed(1)} KB`;
    clearBtn.disabled = false;
    status.textContent = "Decoding and analyzing…";
    track("task_start", { tool: "pitch-detector" });
    try {
      const decoded = await decodePitchFile(file, async (bytes) => {
        const context = ctx();
        if (context.state === "suspended") await context.resume();
        return browserDecode(context)(bytes);
      });
      const analysis = analyzePitch(decoded.channels, decoded.sampleRate);
      lastAnalysis = analysis;
      showEmpty(false);
      const summary = analysis.summary;
      if (summary.note && summary.cents != null) showReading(summary.freq, summary.note, summary.cents, "median summary");
      else showReading(0, null, null, "no stable pitch");
      summaryMeta.textContent = summary.note
        ? `${summary.validFrames} of ${summary.totalWindows} windows passed the gate · ${decoded.origin} · ${decoded.durationSec.toFixed(2)}s · ${decoded.channels.length} ch · ${decoded.sampleRate} Hz`
        : `No window passed the clarity gate (${summary.totalWindows} windows). A chord or noise often fails this single-pitch reading. · ${decoded.origin}`;
      renderTable(analysis);
      status.textContent = summary.note ? "Analysis ready. This is an estimate from one pitch at a time." : "No stable monophonic pitch was found.";
      if (summary.note) track("task_complete", { tool: "pitch-detector", valid_frames: summary.validFrames });
      else track("task_error", { tool: "pitch-detector", reason: "no_stable_pitch" });
    } catch (err) {
      status.className = "rev-status is-error";
      status.textContent = err instanceof Error ? err.message : "The file could not be analyzed.";
      showEmpty(true);
      track("task_error", { tool: "pitch-detector", reason: "decode_failed" });
    }
  });

  releaseBtn.addEventListener("click", () => {
    if (!lastAnalysis?.summary) return;
    for (const row of rows.querySelectorAll("tr.pick")) row.classList.remove("pick");
    const summary = lastAnalysis.summary;
    if (summary.note && summary.cents != null) showReading(summary.freq, summary.note, summary.cents, "median summary");
    else showReading(0, null, null, "no stable pitch");
  });
  clearBtn.addEventListener("click", resetDetector);
  chooseBtn.addEventListener("click", () => fileInput.click());
  trySample.addEventListener("click", async () => {
    status.className = "rev-status";
    status.textContent = "Loading the A4 sample…";
    try {
      await loadSampleFile(fileInput);
    } catch (err) {
      status.className = "rev-status is-error";
      status.textContent = err instanceof Error ? err.message : "The sample could not be loaded.";
    }
  });

  showEmpty(true);
  showReading(0, null, null, "");
}
