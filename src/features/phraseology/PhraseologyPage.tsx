import { useEffect, useMemo, useState } from 'react';
import cardsData from '../../../data/phraseology.json';
import { logAttempt } from '../../lib/attempts';
import { useI18n } from '../../lib/i18n';
import { cardSchema, type Card } from '../../schemas/card';
import { scoreAnswer } from '../frequency/score';
import { dueQueue, review, type CardState } from './leitner';
import { loadStates, saveState } from './store';

const cards: Card[] = cardsData.map((c) => cardSchema.parse(c));
const byId = new Map(cards.map((c) => [c.id, c]));
const today = () => new Date().toISOString().slice(0, 10);
/** "fower (FOW-ER)" gibi açıklamalı ifadelerde yalnızca ana ifade beklenir. */
const core = (phrase: string) => phrase.replace(/\(.*?\)|\/.*$/g, '').trim();

type Mode = 'see' | 'write';

export function PhraseologyPage() {
  const { t, lang } = useI18n();
  const [states, setStates] = useState<Record<string, CardState> | null>(null);
  const [queue, setQueue] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mode, setMode] = useState<Mode>('see');
  const [typed, setTyped] = useState('');
  const [verdict, setVerdict] = useState<boolean | null>(null);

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

  // Önceki kart: yalnızca gezinme; tekrar cevaplanırsa Leitner kaydı yeniden yazılır.
  const goPrev = () => {
    setIndex(index - 1);
    setFlipped(false);
    setTyped('');
    setVerdict(null);
  };

  const answer = (known: boolean) => {
    if (!card) return;
    const next = review(states[card.id], known, today());
    setStates({ ...states, [card.id]: next });
    void saveState(card.id, next);
    void logAttempt({ module: 'phraseology', score: known ? 1 : 0, ref: card.id });
    setIndex(index + 1);
    setFlipped(false);
    setTyped('');
    setVerdict(null);
  };

  const check = () => {
    if (!card) return;
    const ok = scoreAnswer(core(card.phrase), typed);
    setVerdict(ok);
    setFlipped(true);
  };

  return (
    <section>
      <h1>{t('nav.phraseology')}</h1>
      {index > 0 && (
        <button type="button" onClick={goPrev}>
          {t('practice.prev')}
        </button>
      )}
      <p>{t('phraseology.hint')}</p>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <button type="button" aria-pressed={mode === 'see'} onClick={() => setMode('see')}>
          {t('phraseology.modeSee')}
        </button>
        <button
          type="button"
          aria-pressed={mode === 'write'}
          onClick={() => {
            setMode('write');
            setFlipped(false);
            setVerdict(null);
            setTyped('');
          }}
        >
          {t('phraseology.modeWrite')}
        </button>
      </div>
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
          {mode === 'see' ? (
            <>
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
            </>
          ) : (
            <>
              <h2>{card.meaning[lang]}</h2>
              {verdict === null ? (
                <>
                  <input
                    type="text"
                    aria-label={t('phraseology.writeLabel')}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') check();
                    }}
                    style={{ display: 'block', width: '100%' }}
                  />
                  <button type="button" onClick={check} style={{ marginTop: '0.5rem' }}>
                    {t('practice.check')}
                  </button>
                </>
              ) : (
                <>
                  <p>
                    {verdict ? t('frequency.right') : t('frequency.wrong')} —{' '}
                    {t('frequency.expected')}: <strong>{core(card.phrase)}</strong>
                  </p>
                  <p>
                    <em>{t('phraseology.example')}:</em> {card.example}
                  </p>
                  <button type="button" onClick={() => answer(verdict)}>
                    {t('practice.next')}
                  </button>
                </>
              )}
            </>
          )}
        </article>
      )}
    </section>
  );
}
