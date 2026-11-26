/**
 * Map PCM samples to the columns drawn while Reverse Audio plays.
 * Each column is the peak absolute sample in that slice, divided by full scale (32768).
 * The window is centered on the playback time of the buffer being heard.
 * This is amplitude only. It is not a pitch or frequency trace.
 */

export const WAVE_COLUMNS = 72;
/** How much of the clip is on screen at once. Shorter clips show the whole buffer. */
export const WAVE_WINDOW_SECONDS = 0.5;

export function playbackEnergy(
  channels: ArrayLike<number>[],
  sampleRate: number,
  timeSeconds: number,
  columns = WAVE_COLUMNS,
  windowSeconds = WAVE_WINDOW_SECONDS,
): number[] {
  if (columns < 1 || sampleRate <= 0 || channels.length < 1) return [];
  const length = channels[0].length;
  const out = new Array<number>(columns).fill(0);
  if (length < 1) return out;
  const windowFrames = Math.min(length, Math.max(columns, Math.round(windowSeconds * sampleRate)));
  const center = Math.min(length - 1, Math.max(0, Math.round(timeSeconds * sampleRate)));
  let start = Math.round(center - windowFrames / 2);
  if (start < 0) start = 0;
  if (start + windowFrames > length) start = Math.max(0, length - windowFrames);
  const slice = windowFrames / columns;
  for (let column = 0; column < columns; column++) {
    const from = start + Math.floor(column * slice);
    const to = column === columns - 1 ? start + windowFrames : start + Math.floor((column + 1) * slice);
    let peak = 0;
    for (let i = from; i < to; i++) {
      for (const channel of channels) {
        const value = Math.abs(channel[i] ?? 0);
        if (value > peak) peak = value;
      }
    }
    out[column] = peak / 32768;
  }
  return out;
}

export function hottestColumn(energy: number[]): number {
  let index = 0;
  for (let i = 1; i < energy.length; i++) if (energy[i] > energy[index]) index = i;
  return index;
}
