import { audioUrl } from '../../lib/audioUrl';
import { useState } from 'react';
import { readbackPool } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreReadback } from './score';
import { VoiceReadback } from '../voice/VoiceReadback';
import { logAttempt } from '../../lib/attempts';
import { recordMistake } from '../review/mistakes';
import { ReviewQueue } from '../review/ReviewQueue';

export function ReadbackPage() {
  const { t } = useI18n();
  const [voice, setVoice] = useState(false);
  if (voice) {
    return (
      <section>
        <h1>{t('nav.readback')}</h1>
        <button type="button" onClick={() => setVoice(false)}>
          {t('voice.toText')}
        </button>
        <ReviewQueue />
        <VoiceReadback />
      </section>
    );
  }
  return <TypedReadback onVoice={() => setVoice(true)} />;
}

function TypedReadback({ onVoice }: { onVoice: () => void }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * Math.max(1, readbackPool.length)),
  );
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<ReturnType<typeof scoreReadback> | null>(null);
  const [prev, setPrev] = useState<
    { index: number; typed: string; result: ReturnType<typeof scoreReadback> | null }[]
  >([]);

  if (readbackPool.length === 0) {
    return (
      <section>
        <h1>{t('nav.readback')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  const current = readbackPool[index % readbackPool.length]!;
  const { clip, line } = current;

  return (
    <section>
      <h1>{t('nav.readback')}</h1>
      <ReviewQueue />
      <p>{t('readback.prompt')}</p>
      <button type="button" onClick={onVoice}>
        {t('voice.toVoice')}
      </button>
      <SegmentPlayer
        src={audioUrl(clip.audio)}
        t0={line.t0}
        t1={line.t1}
        label={t('practice.listen')}
      />
      <textarea
        aria-label={t('practice.input')}
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        rows={3}
        style={{ display: 'block', width: '100%', marginTop: '0.5rem' }}
      />
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
        <button
          type="button"
          onClick={() => {
            const r = scoreReadback(line.readbackItems ?? [], typed);
            setResult(r);
            if (!r.passed) void recordMistake(clip.id, line.id);
            void logAttempt({
              module: 'readback',
              score: r.total === 0 ? 0 : r.correct / r.total,
              clipId: clip.id,
            });
          }}
        >
          {t('practice.check')}
        </button>
        <button
          type="button"
          onClick={() => {
            setPrev([...prev, { index, typed, result }]);
            setIndex(Math.floor(Math.random() * readbackPool.length));
            setTyped('');
            setResult(null);
          }}
        >
          {t('practice.next')}
        </button>
        {prev.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const last = prev[prev.length - 1]!;
              setPrev(prev.slice(0, -1));
              setIndex(last.index);
              setTyped(last.typed);
              setResult(last.result);
            }}
          >
            {t('practice.prev')}
          </button>
        )}
      </div>
      {result && (
        <div>
          <p>
            {t('practice.score')}: {result.correct}/{result.total}{' '}
            {result.passed ? `· ${t('practice.pass')}` : ''}
          </p>
          <ul>
            {result.results.map((r) => (
              <li key={`${r.type}-${r.value}`}>
                {r.ok ? '✓' : '✗'} {r.type}: {r.value}
              </li>
            ))}
          </ul>
          <p>
            {t('practice.expected')}: {line.text}
          </p>
        </div>
      )}
    </section>
  );
}
