import { UI } from "../lib/config.ts";
import { EN_NAMES, freqToMidiFloat, noteLabel, type Notation, type NoteNames } from "../lib/notes.ts";

/** Y range covers the detection range 50–2200 Hz (≈G1–C#7), PRD B12. */
const Y_LOW = 31; // G1
const Y_HIGH = 97; // C#7

interface Pt {
  t: number;
  m: number;
}

export class PitchLine {
  readonly canvas: HTMLCanvasElement;
  private pts: Pt[] = [];
  private endT: number | null = null; // frozen end time after stop
  notation: Notation = "letter";
  names: NoteNames = EN_NAMES;

  constructor(
    label: string,
    private axisWord: string,
  ) {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "pitch-canvas";
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", label);
  }

  hasData(): boolean {
    return this.pts.length > 0;
  }

  reset(): void {
    this.pts = [];
    this.endT = null;
  }

  start(): void {
    this.endT = null;
  }

  freeze(t: number): void {
    this.endT = t;
  }

  push(t: number, freq: number | null): void {
    if (freq == null) {
      this.pts.push({ t, m: NaN });
    } else {
      this.pts.push({ t, m: freqToMidiFloat(freq) });
    }
    const keep = UI.pitchLineWindowS * 1000 * 3;
    while (this.pts.length && t - this.pts[0].t > keep) this.pts.shift();
  }

  draw(now: number): void {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth || 600;
    const hgt = c.clientHeight || 260;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(hgt * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(hgt * dpr);
    }
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, hgt);
    const css = getComputedStyle(c);
    const ink = css.getPropertyValue("--pl-ink").trim() || "#16324f";
    const grid = css.getPropertyValue("--pl-grid").trim() || "#e0d8c8";
    const line = css.getPropertyValue("--pl-line").trim() || "#e8590c";
    const plotBg = css.getPropertyValue("--pl-plot").trim() || "#fffdf8";
    const left = 54;
    const bottom = 24;
    const top = 8;
    const right = 10;
    const plotW = w - left - right;
    const plotH = hgt - top - bottom;
    const y = (m: number) => top + ((Y_HIGH - m) / (Y_HIGH - Y_LOW)) * plotH;
    g.fillStyle = plotBg;
    g.fillRect(left, top, plotW, plotH);
    g.font = "12px system-ui, sans-serif";
    g.fillStyle = ink;
    g.strokeStyle = grid;
    g.lineWidth = 1;
    // horizontal grid at every C plus the range ends; C4 (60) is a stronger reference
    const labels = [Y_LOW, 36, 48, 60, 72, 84, 96];
    for (const m of labels) {
      const yy = Math.round(y(m)) + 0.5;
      g.beginPath();
      g.moveTo(left, yy);
      g.lineTo(w - right, yy);
      g.strokeStyle = m === 60 ? "rgba(22, 50, 79, 0.35)" : grid;
      g.setLineDash(m === 60 && !this.hasData() ? [4, 4] : []);
      g.stroke();
      g.setLineDash([]);
      g.textAlign = "right";
      g.textBaseline = "middle";
      g.fillStyle = ink;
      g.fillText(noteLabel(m, this.notation, this.names), left - 6, yy);
    }
    // x axis 0..10 s
    const win = UI.pitchLineWindowS;
    g.textAlign = "center";
    g.textBaseline = "top";
    g.fillStyle = ink;
    for (let s = 0; s <= win; s += 2) {
      const xx = left + (s / win) * plotW;
      g.fillText(String(s), xx, hgt - bottom + 6);
    }
    g.textAlign = "right";
    g.textBaseline = "bottom";
    g.fillText(this.axisWord, w - right, hgt - bottom - 3);
    // curve
    const end = this.endT ?? now;
    const start = end - win * 1000;
    g.strokeStyle = line;
    g.lineWidth = 3;
    g.lineJoin = "round";
    g.lineCap = "round";
    g.beginPath();
    let pen = false;
    let lastX = 0;
    let lastY = 0;
    let hasPt = false;
    for (const p of this.pts) {
      if (p.t < start || p.t > end) continue;
      if (!Number.isFinite(p.m)) {
        pen = false;
        continue;
      }
      const xx = left + ((p.t - start) / (win * 1000)) * plotW;
      const yy = y(Math.min(Y_HIGH, Math.max(Y_LOW, p.m)));
      if (!pen) {
        g.moveTo(xx, yy);
        pen = true;
      } else g.lineTo(xx, yy);
      lastX = xx;
      lastY = yy;
      hasPt = true;
    }
    g.stroke();
    if (hasPt) {
      g.fillStyle = line;
      g.beginPath();
      g.arc(lastX, lastY, 3.5, 0, Math.PI * 2);
      g.fill();
    }
  }
}
