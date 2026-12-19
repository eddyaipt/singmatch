/** Idle markup for tools whose controls must be disabled before a clip or a word exists. */

function btn(id: string, label: string, disabled: boolean, extra = ""): string {
  const off = disabled ? " disabled" : "";
  return `<button type="button" class="btn${extra}" id="${id}"${off}>${label}</button>`;
}

export function reverseToolHtml(): string {
  return `<div class="card rev-card">
      <p id="rev-status" class="rev-status" role="status" aria-live="polite">No clip is loaded yet. Record or choose a file to begin.</p>
      <p id="rev-error" class="rev-error" role="alert" hidden></p>
      <p id="rev-wave-label" class="rev-wave-label">Waveform of the clip. Nothing is loaded yet.</p>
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

export function pitchDetectorHtml(): string {
  return `<div class="card rev-card pitch-card">
      <p id="det-status" class="rev-status" role="status" aria-live="polite"></p>
      <p id="det-file-meta" class="rev-note">Choose a local audio file to identify its pitch, or try the 1-second A4 sample (440 Hz). You will see a note name, frequency in Hertz, and cents when a reading is available.</p>
      <div class="actions">
        ${btn("det-choose", "Choose an audio file", false)}
        <input id="det-file" class="rev-file" type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" />
        ${btn("det-sample", "Try a 1-second A4 sample (440 Hz)", false, " btn-primary")}
        ${btn("det-clear", "Clear", true)}
      </div>
      <div id="det-results">
        <p id="det-empty" class="rev-note">No file has been analyzed yet. The reading below stays empty until you choose a file or try the sample. This page does not use a microphone.</p>
        <p id="det-help" class="rev-note" hidden>Frequency is shown first. The summary is the median of windows that passed the clarity gate. Choose a row, or use Freeze reading, to hold one set of values on screen.</p>
        <div class="pitch-readout" id="det-readout">
          <div class="pitch-cell"><div class="k">Frequency (Hz)</div><div class="v" id="det-hz">—</div></div>
          <div class="pitch-cell"><div class="k">Note</div><div class="v" id="det-note">—</div></div>
          <div class="pitch-cell"><div class="k">Cents</div><div class="v" id="det-cents">—</div></div>
        </div>
        <div class="actions">
          ${btn("det-freeze", "Freeze reading", true)}
          ${btn("det-release", "Release reading", true)}
          <span id="det-frozen" class="rev-note"></span>
        </div>
        <p id="det-summary" class="rev-note"></p>
        <div id="det-table-wrap" class="pitch-table-wrap" hidden>
          <table>
            <thead>
              <tr><th>Time</th><th>Frequency (Hz)</th><th>Note</th><th>Cents</th><th>Clarity</th></tr>
            </thead>
            <tbody id="det-rows"></tbody>
          </table>
        </div>
      </div>
    </div>`;
}

export function pitchShifterHtml(): string {
  return `<div class="card rev-card pitch-card">
      <p id="sh-status" class="rev-status" role="status" aria-live="polite"></p>
      <p id="sh-file-meta" class="rev-note">Choose a local audio file, or try the 1-second A4 sample (440 Hz), then set how many semitones to raise or lower its pitch. Shift, Preview, and Download stay off until a file is ready and, for the last two, until the shift has finished.</p>
      <div class="actions">
        ${btn("sh-choose", "Choose an audio file", false)}
        <input id="sh-file" class="rev-file" type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac" />
        ${btn("sh-sample", "Try a 1-second A4 sample (440 Hz)", false, " btn-primary")}
      </div>
      <label class="pitch-semi" for="sh-semi">Semitones
        <input id="sh-semi" type="range" min="-12" max="12" step="1" value="0" />
        <span id="sh-semi-label">0 (unison)</span>
      </label>
      <p class="rev-note">Positive values raise the pitch; negative values lower it. Each step is one semitone. This page's control runs from −12 to +12.</p>
      <p class="rev-note">Pitch is shifted in semitones; the length of the clip stays the same. This page does not use playbackRate as a stand-in for a pitch-only change.</p>
      <div class="actions">
        ${btn("sh-process", "Shift and prepare preview", true, " btn-primary")}
        ${btn("sh-play-orig", "Play original", true)}
        ${btn("sh-preview", "Preview", true)}
        ${btn("sh-stop", "Stop", true)}
        ${btn("sh-download", "Download WAV", true)}
        ${btn("sh-clear", "Clear", true)}
      </div>
      <p id="sh-preview-hint" class="rev-note">Preview will be available after the shifted audio is ready.</p>
      <p class="rev-note">Save the shifted audio as a WAV file.</p>
      <p class="rev-note">Large shifts can sound distorted. Listen to the preview before you keep a copy, if preview is available.</p>
    </div>`;
}

export function wordToolHtml(): string {
  return `<div class="card word-card">
      <div id="word-round">
        <p id="word-status" class="rev-status" role="status" aria-live="polite">Choose New word to hear a word backwards. The spelling stays hidden until you reveal it.</p>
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
        <p class="rev-note">The word list is still marked as pending editorial review. The backwards sound is synthesized on this page, then reversed.</p>
      </div>
    </div>`;
}

export function vocalRangeHtml(): string {
  return `<div class="card rev-card pitch-card">
      <p id="vr-status" class="rev-status" role="status" aria-live="polite">Press Start Vocal Range Test to find your lowest comfortable note first, then your highest.</p>
      <p id="vr-error" class="rev-error" role="alert" hidden></p>
      <div class="pitch-readout" id="vr-readout">
        <div class="pitch-cell"><div class="k">Current note</div><div class="v" id="vr-current">—</div></div>
        <div class="pitch-cell"><div class="k">Lowest note</div><div class="v" id="vr-low">—</div></div>
        <div class="pitch-cell"><div class="k">Highest note</div><div class="v" id="vr-high">—</div></div>
      </div>
      <div class="actions">
        ${btn("vr-start", "Start Vocal Range Test", false, " btn-primary")}
        ${btn("vr-next", "Next: find highest note", true)}
        ${btn("vr-finish", "Finish & see range", true)}
        ${btn("vr-reset", "Reset", true)}
      </div>
      <div class="actions">
        <span class="rev-note">Reference tones:</span>
        <button type="button" class="btn" data-vr-tone="48">Play C3</button>
        <button type="button" class="btn" data-vr-tone="60">Play C4</button>
        <button type="button" class="btn" data-vr-tone="67">Play G4</button>
      </div>
      <div id="vr-result" class="done" hidden>
        <p id="vr-span" class="feedback" data-kind="in-tune"></p>
        <p id="vr-voice" class="rev-note"></p>
      </div>
      <p class="rev-note">Audio stays in your browser for live pitch detection; nothing is recorded or uploaded.</p>
    </div>`;
}
