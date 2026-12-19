/// <reference lib="webworker" />
// Tarayıcıda Whisper (transformers.js). Ses dışarı gönderilmez; model yalnızca ilk kullanımda iner.
import { pipeline } from '@huggingface/transformers';

type Recognizer = (audio: Float32Array) => Promise<{ text: string }>;
let asr: Recognizer | null = null;

self.onmessage = async (
  e: MessageEvent<{ type: 'load'; model: string } | { type: 'transcribe'; audio: Float32Array }>,
) => {
  const msg = e.data;
  try {
    if (msg.type === 'load') {
      const p = await pipeline('automatic-speech-recognition', msg.model, {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info: { status: string; progress?: number }) => {
          if (info.status === 'progress' && typeof info.progress === 'number') {
            self.postMessage({ type: 'progress', value: info.progress / 100 });
          }
        },
      });
      asr = p as unknown as Recognizer;
      self.postMessage({ type: 'ready' });
    } else if (msg.type === 'transcribe') {
      if (!asr) throw new Error('model not loaded');
      const out = await asr(msg.audio);
      self.postMessage({ type: 'result', text: out.text });
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};
