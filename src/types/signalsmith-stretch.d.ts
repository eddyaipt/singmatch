/** Types for signalsmith-stretch 1.3.2. The npm package ships JavaScript only. */
declare module "signalsmith-stretch" {
  interface StretchNode extends AudioNode {
    addBuffers(sampleBuffers: ArrayLike<number>[]): Promise<number>;
    schedule(change: Record<string, unknown>, adjustPrevious?: boolean): void;
    start(when?: number, offset?: number, duration?: number): void;
    latency(): number;
    inputTime?: number;
  }

  export default function SignalsmithStretch(
    audioContext: BaseAudioContext,
    channelOptions?: AudioWorkletNodeOptions,
  ): Promise<StretchNode>;
}
