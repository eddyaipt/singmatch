/** Idle markup for tools whose controls must be disabled before a clip or a word exists. */

function btn(id: string, label: string, disabled: boolean, extra = ""): string {
  const off = disabled ? " disabled" : "";
  return `<button type="button" class="btn${extra}" id="${id}"${off}>${label}</button>`;
}

export function reverseToolHtml(): string {
  return `<div class="card rev-card">
      <p id="rev-status" class="rev-status" role="status" aria-live="polite">No clip is loaded yet. Record or choose a file to begin.</p>
      <p id="rev-error" class="rev-error" role="alert" hidden></p>
      <p id="rev-wave-label" class="rev-wave-label">Waveform of the original clip. Nothing is loaded yet.</p>
      <canvas id="rev-wave" class="rev-wave" width="640" height="96" aria-hidden="true"></canvas>
      <div class="actions" id="rev-inputs">
        ${btn("rev-record", "Start recording", false, " btn-record")}
        ${btn("rev-choose", "Choose an audio file", false)}
        <input id="rev-file" class="rev-file" type="file" accept="audio/wav,audio/wave,audio/x-wav,.wav,audio/*" />
      </div>
      <div class="actions" id="rev-outputs">
        ${btn("rev-play-original", "Play original", true)}
        ${btn("rev-play-reversed", "Play reversed", true)}
        ${btn("rev-save-original", "Save original", true)}
        ${btn("rev-save-reversed", "Save reversed", true)}
        ${btn("rev-clear", "Clear clip", true)}
      </div>
      <p id="rev-note" class="rev-note"></p>
    </div>`;
}

export function wordToolHtml(): string {
  return `<div class="card word-card">
      <div class="actions" role="group" aria-label="Where you play">
        <button type="button" class="btn btn-primary" id="word-device" aria-pressed="true">On this device</button>
        <button type="button" class="btn" id="word-friends" aria-pressed="false">With friends</button>
      </div>
      <p id="word-friends-note" class="rev-note" hidden>With friends is not available yet. This page cannot start a match on another device, create a challenge link, or upload a recording. Use On this device to practice with the starter list in this browser.</p>
      <div id="word-device-panel">
        <p id="word-status" class="rev-status" role="status" aria-live="polite">Choose New word to hear a starter word backwards. The spelling stays hidden until you reveal it.</p>
        <p id="word-error" class="rev-error" role="alert" hidden></p>
        <p id="word-wave-label" class="rev-wave-label">Waveform of the backwards sound. No word is selected yet.</p>
        <canvas id="word-wave" class="rev-wave" width="640" height="96" aria-hidden="true"></canvas>
        <div class="actions">
          ${btn("word-new", "New word", false, " btn-primary")}
          ${btn("word-play", "Play it backwards", true)}
          ${btn("word-record", "Record your copy", true, " btn-record")}
          ${btn("word-reveal", "Reveal the word", true)}
        </div>
        <div class="actions">
          ${btn("word-play-copy", "Play your copy", true)}
          ${btn("word-play-flipped", "Play your copy flipped forward", true)}
          ${btn("word-play-forward", "Play the word forward", true)}
        </div>
        <p id="word-answer" class="word-answer" hidden></p>
        <p class="rev-note">Starter list, pending editorial review. The backwards sound is synthesized on this page, then reversed.</p>
      </div>
    </div>`;
}
