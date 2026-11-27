/**
 * Fixed-position bar levels for the Reverse Audio capsule.
 * Column i is always the same frequency band. It does not slide with playback time.
 * Each level is the band's amplitude in a short window of the buffer being heard,
 * around the current playback time. This is not a pitch lane and not a time-scrolling waveform.
 */

/** One bar per band, low frequency on the left. */
export const WAVE_COLUMNS = 24;
/** Length of the slice analyzed at the playhead. */
export const ANALYSIS_SECONDS = 0.043;
/** Absolute amplitude below which the slice is drawn as silence. */
export const SILENCE_FLOOR = 0.012;
/**
 * Amplitude that should read as a full-height bar.
 * Louder than this stays full. Quieter stays shorter. Frames are not re-stretched to their own peak,
 * so a quiet passage cannot look as tall as a loud one.
 */
export const LEVEL_REF = 0.07;

export function playbackEnergy(
  channels: ArrayLike<number>[],
  sampleRate: number,
  timeSeconds: number,
  columns = WAVE_COLUMNS,
): number[] {
  if (columns < 1 || sampleRate <= 0 || channels.length < 1) return [];
  const length = channels[0].length;
  const out = new Array<number>(columns).fill(0);
  if (length < 1) return out;
  const size = analysisSize(sampleRate);
  const center = Math.min(length - 1, Math.max(0, Math.round(timeSeconds * sampleRate)));
  const start = center - (size >> 1);
  let peak = 0;
  const real = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    const index = start + i;
    let sample = 0;
    if (index >= 0 && index < length) {
      for (const channel of channels) {
        const value = Math.abs(channel[index] ?? 0);
        if (value > sample) sample = value;
      }
    }
    if (sample > peak) peak = sample;
    real[i] = (sample / 32768) * hann(i, size);
  }
  if (peak / 32768 < SILENCE_FLOOR) return out;
  const mags = fftMagnitudes(real);
  const edges = bandEdges(columns, sampleRate, size);
  const norm = size / 4;
  for (let band = 0; band < columns; band++) {
    let mag = 0;
    for (let bin = edges[band].lo; bin < edges[band].hi; bin++) if (mags[bin] > mag) mag = mags[bin];
    out[band] = toLevel(mag / norm);
  }
  return out;
}

/** Map an estimated sine amplitude to a bar height. Silence stays 0. A loud tone reaches 1. */
export function toLevel(amplitude: number): number {
  if (amplitude < SILENCE_FLOOR * 0.45) return 0;
  return Math.min(1, (amplitude / LEVEL_REF) ** 0.65);
}

export function hottestColumn(energy: number[]): number {
  let index = 0;
  for (let i = 1; i < energy.length; i++) if (energy[i] > energy[index]) index = i;
  return index;
}

function analysisSize(sampleRate: number): number {
  const target = Math.round(sampleRate * ANALYSIS_SECONDS);
  let size = 256;
  while (size < target && size < 2048) size <<= 1;
  return size;
}

function hann(index: number, size: number): number {
  return 0.5 - 0.5 * Math.cos((2 * Math.PI * index) / (size - 1));
}

function bandEdges(columns: number, sampleRate: number, size: number): { lo: number; hi: number }[] {
  const nyquist = sampleRate / 2;
  const maxHz = Math.min(nyquist * 0.9, 12000);
  const minHz = Math.min(70, maxHz / 8);
  const logMin = Math.log(minHz);
  const logMax = Math.log(maxHz);
  const edges: { lo: number; hi: number }[] = [];
  for (let i = 0; i < columns; i++) {
    const startHz = Math.exp(logMin + ((logMax - logMin) * i) / columns);
    const endHz = Math.exp(logMin + ((logMax - logMin) * (i + 1)) / columns);
    let lo = Math.max(1, Math.floor((startHz * size) / sampleRate));
    let hi = Math.min(size / 2, Math.max(lo + 1, Math.ceil((endHz * size) / sampleRate)));
    edges.push({ lo, hi });
  }
  return edges;
}

/** In-place radix-2 FFT. `real` is replaced. Returns magnitudes for bins 0..N/2. */
function fftMagnitudes(real: Float64Array): Float64Array {
  const n = real.length;
  const imag = new Float64Array(n);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const swap = real[i];
      real[i] = real[j];
      real[j] = swap;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wLenRe = Math.cos(ang);
    const wLenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const evenRe = real[i + j];
        const evenIm = imag[i + j];
        const oddRe = real[i + j + half];
        const oddIm = imag[i + j + half];
        const vRe = oddRe * wRe - oddIm * wIm;
        const vIm = oddRe * wIm + oddIm * wRe;
        real[i + j] = evenRe + vRe;
        imag[i + j] = evenIm + vIm;
        real[i + j + half] = evenRe - vRe;
        imag[i + j + half] = evenIm - vIm;
        const nextRe = wRe * wLenRe - wIm * wLenIm;
        wIm = wRe * wLenIm + wIm * wLenRe;
        wRe = nextRe;
      }
    }
  }
  const mags = new Float64Array(n / 2 + 1);
  for (let k = 0; k <= n / 2; k++) mags[k] = Math.hypot(real[k], imag[k]);
  return mags;
}
