import { useRef, useState } from 'react';
import { playWithNoise, stopNoise, useNoiseLevel } from '../lib/noise';

/** Yalnızca bir satırın aralığını (t0–t1) çalar, sonra durur. */
export function SegmentPlayer({
  src,
  t0,
  t1,
  label,
}: {
  src: string;
  t0: number;
  t1: number;
  label: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const noise = useNoiseLevel();
  return (
    <>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => {
          stopNoise();
          setPlaying(false);
        }}
        onTimeUpdate={() => {
          const el = audio.current;
          if (el && el.currentTime >= t1) el.pause();
        }}
      />
      <button
        type="button"
        // Dinle tuşuna basınca metin alanının odağı ve klavye kapanmasın.
        onPointerDown={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          const el = audio.current;
          if (!el) return;
          el.currentTime = t0;
          playWithNoise(el, noise);
        }}
      >
        {playing ? '…' : label}
      </button>
    </>
  );
}
