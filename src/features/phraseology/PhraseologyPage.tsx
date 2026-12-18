import { useEffect, useMemo, useState } from 'react';
import cardsData from '../../../data/phraseology.json';
import { useI18n } from '../../lib/i18n';
import { cardSchema, type Card } from '../../schemas/card';
import { dueQueue, review, type CardState } from './leitner';
import { loadStates, saveState } from './store';
import { logAttempt } from '../../lib/attempts';

const cards: Card[] = cardsData.map((c) => cardSchema.parse(c));
const byId = new Map(cards.map((c) => [c.id, c]));
const today = () => new Date().toISOString().slice(0, 10);

export function PhraseologyPage() {
  const { t, lang } = useI18n();
  const [states, setStates] = useState<Record<string, CardState> | null>(null);
  const [queue, setQueue] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    let alive = true;
    loadStates().then((s) => {
      if (!alive) return;
      setStates(s);
      setQueue(
        dueQueue(
          cards.map((c) => c.id),
          s,
          today(),
        ),
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  const card = useMemo(() => byId.get(queue[index] ?? ''), [queue, index]);

  if (states === null) return null;

  const answer = (known: boolean) => {
    if (!card) return;
    const next = review(states[card.id], known, today());
    setStates({ ...states, [card.id]: next });
    void saveState(card.id, next);
    void logAttempt({ module: 'phraseology', score: known ? 1 : 0 });
    setIndex(index + 1);
    setFlipped(false);
  };

  return (
    <section>
      <h1>{t('nav.phraseology')}</h1>
      <p>{t('phraseology.hint')}</p>
      {!card ? (
        <p>{t('phraseology.done')}</p>
      ) : (
        <article aria-label={t('nav.phraseology')} style={{ maxWidth: '40rem' }}>
          <p>
            {index + 1} / {queue.length} · {t(`phraseology.cat.${card.category}`)}
            {card.status !== 'approved' && card.status !== 'reviewed' && (
              <>
                {' '}
                · <strong>{t('phraseology.draft')}</strong>
              </>
            )}
          </p>
          <h2>{card.phrase}</h2>
          {!flipped ? (
            <button type="button" onClick={() => setFlipped(true)}>
              {t('phraseology.flip')}
            </button>
          ) : (
            <>
              <p>{card.meaning[lang]}</p>
              <p>
                <em>{t('phraseology.example')}:</em> {card.example}
              </p>
              {card.icaoNote && <p>{card.icaoNote[lang]}</p>}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={() => answer(true)}>
                  {t('phraseology.know')}
                </button>
                <button type="button" onClick={() => answer(false)}>
                  {t('phraseology.dontKnow')}
                </button>
              </div>
            </>
          )}
        </article>
      )}
    </section>
  );
}
