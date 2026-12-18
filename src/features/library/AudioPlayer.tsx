import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { activeLineIndex, loopSeek, nextRate, rewind, type AbLoop } from './playback';
import type { Clip } from '../../schemas/clip';

export function AudioPlayer({ src, lines }: { src: string; lines: Clip['lines'] }) {
  const { t } = useI18n();
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [rate, setRate] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState<AbLoop>({});
  const [segmentEnd, setSegmentEnd] = useState<number | null>(null);
  const active = activeLineIndex(lines, time);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate, src]);

  const seek = (to: number) => {
    if (audio.current) audio.current.currentTime = to;
    setTime(to);
  };

  const onTime = () => {
    const el = audio.current;
    if (!el) return;
    if (segmentEnd !== null && el.currentTime >= segmentEnd) {
      el.pause();
      setSegmentEnd(null);
    }
    const target = loopSeek(loop, el.currentTime);
    if (target !== null) el.currentTime = target;
    setTime(el.currentTime);
  };

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  };

  return (
    <div>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onTimeUpdate={onTime}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <button type="button" onClick={toggle}>
          {playing ? '❚❚' : '▶'}
        </button>
        <button type="button" onClick={() => seek(rewind(time))}>
          {t('library.back5')}
        </button>
        <button type="button" onClick={() => setRate(nextRate(rate))}>
          {t('library.rate')} {rate}x
        </button>
        <button type="button" onClick={() => setLoop({ ...loop, a: time })}>
          {t('library.setA')} {loop.a !== undefined ? loop.a.toFixed(1) : ''}
        </button>
        <button type="button" onClick={() => setLoop({ ...loop, b: time })}>
          {t('library.setB')} {loop.b !== undefined ? loop.b.toFixed(1) : ''}
        </button>
        <button type="button" onClick={() => setLoop({})}>
          {t('library.clearLoop')}
        </button>
      </div>
      <ol style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
        {lines.map((line, i) => (
          <li key={line.id}>
            <button
              type="button"
              onClick={() => {
                // Satır çalma: yalnızca bu satırın aralığını çalar, sonra durur (readback için).
                seek(line.t0);
                setSegmentEnd(line.t1);
                void audio.current?.play();
              }}
              style={{
                width: '100%',
                textAlign: 'left',
                color: '#1b1f24',
                background: i === active ? '#ffe8a3' : '#fff',
                border: '1px solid #d0d4da',
                marginBottom: '0.25rem',
              }}
            >
              <strong>
                {line.speaker} {line.t0.toFixed(1)}–{line.t1.toFixed(1)}s
              </strong>{' '}
              {line.text}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
