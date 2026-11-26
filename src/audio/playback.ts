/** Play a PCM clip in the page. Pause keeps the position. Nothing is uploaded. */
import { audioContextCtor } from "./mic.ts";
import type { PcmClip } from "./wav.ts";

export class ClipPlayer {
  private ctx: AudioContext | null = null;
  private node: AudioBufferSourceNode | null = null;
  private clip: PcmClip | null = null;
  private offset = 0;
  private startedAt = 0;
  playing = false;

  private context(): AudioContext {
    if (this.ctx) return this.ctx;
    const Ctor = audioContextCtor();
    if (!Ctor) throw new Error("no-audio-context");
    this.ctx = new Ctor();
    return this.ctx;
  }

  async play(clip: PcmClip, onEnded: () => void): Promise<void> {
    const ctx = this.context();
    if (ctx.state === "suspended") await ctx.resume();
    const duration = clip.channels[0].length / clip.sampleRate;
    const resumeAt = this.clip === clip && this.offset < duration - 0.02 ? this.offset : 0;
    this.halt();
    const buffer = ctx.createBuffer(clip.channels.length, clip.channels[0].length, clip.sampleRate);
    clip.channels.forEach((channel, index) => {
      const data = buffer.getChannelData(index);
      for (let i = 0; i < channel.length; i++) data[i] = channel[i] < 0 ? channel[i] / 32768 : channel[i] / 32767;
    });
    const start = Math.min(Math.max(0, resumeAt), Math.max(0, buffer.duration - 0.01));
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(ctx.destination);
    node.onended = () => {
      if (this.node !== node) return;
      this.playing = false;
      if (this.clip) this.offset = this.clip.channels[0].length / this.clip.sampleRate;
      this.node = null;
      onEnded();
    };
    node.start(0, start);
    this.node = node;
    this.clip = clip;
    this.offset = start;
    this.startedAt = ctx.currentTime;
    this.playing = true;
  }

  pause(): void {
    if (!this.playing || !this.ctx || !this.clip) return;
    const duration = this.clip.channels[0].length / this.clip.sampleRate;
    this.offset = Math.min(duration, this.offset + (this.ctx.currentTime - this.startedAt));
    this.halt();
    this.playing = false;
  }

  stop(): void {
    this.offset = 0;
    this.clip = null;
    this.halt();
    this.playing = false;
  }

  /** Playback position in seconds for the clip that is loaded. Frozen while paused. */
  currentTime(): number {
    if (!this.clip) return 0;
    const duration = this.clip.channels[0].length / this.clip.sampleRate;
    if (!this.playing || !this.ctx) return Math.min(Math.max(0, this.offset), duration);
    const elapsed = this.offset + (this.ctx.currentTime - this.startedAt);
    return Math.min(Math.max(0, elapsed), duration);
  }

  private halt(): void {
    const node = this.node;
    this.node = null;
    if (!node) return;
    node.onended = null;
    try {
      node.stop();
    } catch {
      /* already stopped */
    }
    node.disconnect();
  }
}
