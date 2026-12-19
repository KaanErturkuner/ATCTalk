import { useSyncExternalStore } from 'react';

/** Gürültü seviyesi: ses kayıtları sabit kalır; gürültü oynatma sırasında tarayıcıda eklenir. */
export type NoiseLevel = 'easy' | 'medium' | 'hard';

const KEY = 'atc-talk.noise';
const AMP: Record<NoiseLevel, number> = { easy: 0.02, medium: 0.06, hard: 0.12 };
const listeners = new Set<() => void>();

function readStored(): NoiseLevel {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'easy' || v === 'hard' ? v : 'medium';
  } catch {
    return 'medium';
  }
}

let current: NoiseLevel = readStored();

export function setNoiseLevel(level: NoiseLevel): void {
  current = level;
  try {
    localStorage.setItem(KEY, level);
  } catch {
    // depolama kullanılamıyorsa seçim bu oturumda geçerli kalır
  }
  listeners.forEach((f) => f());
}

export function useNoiseLevel(): NoiseLevel {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    () => current,
  );
}

let ctx: AudioContext | null = null;
const sources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
let hiss: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

function audioContext(): AudioContext | null {
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

/** Bant sınırlı hışırtı: iki saniyelik döngü. */
function hissBuffer(c: AudioContext): AudioBuffer {
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  let peak = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.9 + (Math.random() * 2 - 1) * 0.1;
    data[i] = last;
    peak = Math.max(peak, Math.abs(last));
  }
  if (peak > 0) for (let i = 0; i < len; i++) data[i] = data[i]! / peak;
  return buf;
}

export function stopNoise(): void {
  if (!hiss) return;
  try {
    hiss.src.stop();
  } catch {
    // zaten durmuş
  }
  hiss.src.disconnect();
  hiss.gain.disconnect();
  hiss = null;
}

/** Kaydı çalar ve seçili seviyede gürültü ekler. Bir tıklama hareketi içinden çağrılmalıdır. */
export function playWithNoise(el: HTMLMediaElement, level: NoiseLevel): void {
  const c = audioContext();
  if (!c) {
    void el.play();
    return;
  }
  void c.resume();
  let node = sources.get(el);
  if (!node) {
    node = c.createMediaElementSource(el);
    node.connect(c.destination);
    sources.set(el, node);
  }
  stopNoise();
  const src = c.createBufferSource();
  src.buffer = hissBuffer(c);
  src.loop = true;
  const gain = c.createGain();
  gain.gain.value = AMP[level];
  src.connect(gain);
  gain.connect(c.destination);
  src.start();
  hiss = { src, gain };
  void el.play();
}
