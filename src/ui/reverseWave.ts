/** Filled, vertically mirrored waveform for the Reverse Audio capsule. Driven only by playbackEnergy(). */

const INK = "#16324f";

export function drawReverseWave(canvas: HTMLCanvasElement, energy: number[] | null): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  if (!energy || energy.length < 2) return;
  const padX = Math.round(width * 0.045);
  const padY = Math.round(height * 0.22);
  const mid = height / 2;
  const inner = width - padX * 2;
  const half = Math.max(1, height / 2 - padY);
  const last = energy.length - 1;
  ctx.beginPath();
  for (let i = 0; i < energy.length; i++) {
    const x = padX + (i / last) * inner;
    const y = mid - Math.min(1, Math.max(0, energy[i])) * half;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = last; i >= 0; i--) {
    const x = padX + (i / last) * inner;
    const y = mid + Math.min(1, Math.max(0, energy[i])) * half;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.fill();
}
