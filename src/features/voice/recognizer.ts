/** Ana iş parçacığı tarafı: modeli yükler, ses dizisini tanıtır. */
export const MODELS = {
  base: 'Xenova/whisper-base.en',
  tiny: 'Xenova/whisper-tiny.en',
} as const;
export type ModelKey = keyof typeof MODELS;

type Reply =
  | { type: 'progress'; value: number }
  | { type: 'ready' }
  | { type: 'result'; text: string }
  | { type: 'error'; message: string };

export class Recognizer {
  private worker = new Worker(new URL('./whisper.worker.ts', import.meta.url), { type: 'module' });
  private pending: ((r: Reply) => void) | null = null;

  constructor() {
    this.worker.onmessage = (e: MessageEvent<Reply>) => this.pending?.(e.data);
  }

  private ask(msg: unknown, transfer: Transferable[] = []): Promise<Reply> {
    return new Promise((resolve) => {
      this.pending = (r) => {
        if (r.type === 'progress') return;
        this.pending = null;
        resolve(r);
      };
      this.worker.postMessage(msg, transfer);
    });
  }

  load(model: string, onProgress: (v: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      this.pending = (r) => {
        if (r.type === 'progress') onProgress(r.value);
        else if (r.type === 'ready') {
          this.pending = null;
          resolve();
        } else if (r.type === 'error') {
          this.pending = null;
          reject(new Error(r.message));
        }
      };
      this.worker.postMessage({ type: 'load', model });
    });
  }

  async transcribe(audio: Float32Array): Promise<string> {
    const r = await this.ask({ type: 'transcribe', audio }, [audio.buffer]);
    if (r.type === 'error') throw new Error(r.message);
    return r.type === 'result' ? r.text : '';
  }

  dispose() {
    this.worker.terminate();
  }
}

/** Kayıt blobunu 16 kHz mono Float32'ye çevirir (Whisper girişi). */
export async function toPcm16k(blob: Blob): Promise<Float32Array> {
  const ctx = new AudioContext({ sampleRate: 16000 });
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    return buf.getChannelData(0).slice();
  } finally {
    void ctx.close();
  }
}
