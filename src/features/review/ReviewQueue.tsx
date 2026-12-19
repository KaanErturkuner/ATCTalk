import { useEffect, useState } from 'react';
import { audioUrl } from '../../lib/audioUrl';
import { clips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { answerMistake, dueMistakes, type DueMistake } from './mistakes';

/** Bugün tekrarı gereken yanlış readback satırları. */
export function ReviewQueue() {
  const { t } = useI18n();
  const [items, setItems] = useState<DueMistake[] | null>(null);
  const [index, setIndex] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    void dueMistakes().then(setItems);
  }, []);

  if (!items || items.length === 0) return null;
  const current = items[index];
  if (!current) return null;
  const clip = clips.find((c) => c.id === current.clipId);
  const line = clip?.lines.find((l) => l.id === current.lineId);
  if (!clip || !line) return null;

  const answer = async (known: boolean) => {
    await answerMistake(current.id, known);
    setShow(false);
    setIndex(index + 1);
  };

  return (
    <section aria-label={t('review.title')} style={{ marginBottom: '1rem' }}>
      <h2>
        {t('review.title')} ({items.length - index})
      </h2>
      <SegmentPlayer
        src={audioUrl(clip.audio)}
        t0={line.t0}
        t1={line.t1}
        label={t('practice.listen')}
      />
      {show ? (
        <div>
          <p>
            <strong>{line.speaker}:</strong> {line.text}
          </p>
          <ul>
            {(line.readbackItems ?? []).map((r) => (
              <li key={`${r.type}-${r.value}`}>
                {r.type}: {r.value}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => answer(true)}>
            {t('review.known')}
          </button>{' '}
          <button type="button" onClick={() => answer(false)}>
            {t('review.unknown')}
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setShow(true)}>
          {t('review.reveal')}
        </button>
      )}
    </section>
  );
}
