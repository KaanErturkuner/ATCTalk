import { audioUrl } from '../../lib/audioUrl';
import { useState } from 'react';
import { dictationPool as allDictation } from '../../lib/content';
import { useLevelPool } from '../../lib/level';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreDictation } from './score';
import { logAttempt } from '../../lib/attempts';

export function DictationPage() {
  const { t } = useI18n();
  const dictationPool = useLevelPool(allDictation, (p) => p.clip.difficulty);
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * Math.max(1, dictationPool.length)),
  );
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<ReturnType<typeof scoreDictation> | null>(null);
  const [prev, setPrev] = useState<
    { index: number; typed: string; result: ReturnType<typeof scoreDictation> | null }[]
  >([]);

  if (dictationPool.length === 0) {
    return (
      <section>
        <h1>{t('nav.dictation')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  const { clip, line } = dictationPool[index % dictationPool.length]!;
  const missing = result?.ops.filter((o) => o.type === 'del').map((o) => o.expected) ?? [];
  const extra = result?.ops.filter((o) => o.type === 'ins').map((o) => o.typed) ?? [];
  const wrong =
    result?.ops.filter((o) => o.type === 'sub').map((o) => `${o.typed}→${o.expected}`) ?? [];

  return (
    <section>
      <h1>{t('nav.dictation')}</h1>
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
            const r = scoreDictation(line.text, typed);
            setResult(r);
            void logAttempt({ module: 'dictation', score: r.accuracy, clipId: clip.id });
          }}
        >
          {t('practice.check')}
        </button>
        <button
          type="button"
          onClick={() => {
            setPrev([...prev, { index, typed, result }]);
            setIndex(Math.floor(Math.random() * dictationPool.length));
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
            {t('practice.accuracy')}: {Math.round(result.accuracy * 100)}%
          </p>
          {missing.length > 0 && (
            <p>
              {t('practice.missing')}: {missing.join(', ')}
            </p>
          )}
          {wrong.length > 0 && (
            <p>
              {t('practice.wrong')}: {wrong.join(', ')}
            </p>
          )}
          {extra.length > 0 && (
            <p>
              {t('practice.extra')}: {extra.join(', ')}
            </p>
          )}
          <p>
            {t('practice.expected')}: {line.text}
          </p>
        </div>
      )}
    </section>
  );
}
