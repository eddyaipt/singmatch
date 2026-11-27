/**
 * Discrete, center-symmetric bars for the Reverse Audio capsule.
 * Bar height is the display level of the clip being heard. A zero level draws nothing.
 */

const INK = "#16324f";

export interface WaveBar {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Layout only. Level 1 fills most of the capsule; level 0 is omitted. */
export function waveBars(levels: number[] | null, width: number, height: number): WaveBar[] {
  if (!levels || levels.length < 1 || width < 2 || height < 2) return [];
  const padX = Math.round(width * 0.035);
  const padY = Math.round(height * 0.06);
  const inner = Math.max(1, width - padX * 2);
  const slot = inner / levels.length;
  const barW = Math.max(2, slot * 0.58);
  const maxH = Math.max(1, height - padY * 2);
  const bars: WaveBar[] = [];
  for (let i = 0; i < levels.length; i++) {
    const level = Math.min(1, Math.max(0, levels[i] ?? 0));
    const barH = level * maxH;
    if (barH < 1.5) continue;
    bars.push({
      x: padX + i * slot + (slot - barW) / 2,
      y: (height - barH) / 2,
      width: barW,
      height: barH,
    });
  }
  return bars;
}

export function drawReverseWave(canvas: HTMLCanvasElement, levels: number[] | null): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = INK;
  for (const bar of waveBars(levels, canvas.width, canvas.height)) {
    const radius = Math.min(bar.width / 2, bar.height / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(bar.x, bar.y, bar.width, bar.height, radius);
    else ctx.rect(bar.x, bar.y, bar.width, bar.height);
    ctx.fill();
  }
}
