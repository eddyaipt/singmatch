/**
 * Map PCM samples to the columns drawn while Reverse Audio plays.
 * Each column is the peak absolute sample in that slice, divided by full scale (32768).
 * The window is centered on the playback time of the buffer being heard.
 * This is amplitude only. It is not a pitch or frequency trace.
 */

/** Few enough columns that each one reads as its own mark, not a solid ribbon. */
export const WAVE_COLUMNS = 24;
/**
 * Short window so neighboring columns are different syllables of the clip being heard,
 * not a half-second of similar peaks blended into one bar.
 */
export const WAVE_WINDOW_SECONDS = 0.22;
/** Below this absolute peak, the window is treated as silence so noise is not stretched into a bounce. */
export const SILENCE_FLOOR = 0.012;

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

/**
 * Stretch the current window so its loudest column reaches full height and quieter columns drop away.
 * Scaling uses only these samples. Silence stays at zero.
 */
export function displayLevels(raw: number[]): number[] {
  let max = 0;
  for (const value of raw) if (value > max) max = value;
  if (max < SILENCE_FLOOR) return raw.map(() => 0);
  return raw.map((value) => {
    const scaled = Math.min(1, Math.max(0, value / max));
    return scaled === 0 ? 0 : scaled ** 0.42;
  });
}

export function hottestColumn(energy: number[]): number {
  let index = 0;
  for (let i = 1; i < energy.length; i++) if (energy[i] > energy[index]) index = i;
  return index;
}
