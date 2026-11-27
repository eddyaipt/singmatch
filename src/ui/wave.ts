/** Draw one channel as vertical peaks. The canvas is decorative. */

export function drawWave(canvas: HTMLCanvasElement, channel: Int16Array): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#d8ecea";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#16324f";
  ctx.lineWidth = 1;
  ctx.beginPath();
  const step = Math.max(1, Math.floor(channel.length / width));
  for (let x = 0; x < width; x++) {
    let peak = 0;
    const start = x * step;
    for (let i = 0; i < step && start + i < channel.length; i++) {
      const value = Math.abs(channel[start + i]);
      if (value > peak) peak = value;
    }
    const amp = (peak / 32768) * (height / 2 - 2);
    ctx.moveTo(x + 0.5, height / 2 - amp);
    ctx.lineTo(x + 0.5, height / 2 + amp);
  }
  ctx.stroke();
}
