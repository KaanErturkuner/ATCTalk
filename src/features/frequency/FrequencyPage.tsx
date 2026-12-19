import { useState } from 'react';
import { audioUrl } from '../../lib/audioUrl';
import type { Clip } from '../../schemas/clip';
import { frequencyClips as allFrequency } from '../../lib/content';
import { useLevel, useLevelPool } from '../../lib/level';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { RadioFeed } from '../../ui/RadioFeed';
import { scoreAnswer } from './score';
import { logAttempt } from '../../lib/attempts';

type Question = Clip['questions'][number];

/** Yeni tur: rastgele kesit, kesitin soru havuzundan karışık 3–4 soru. */
function newRound(list: Clip[]): { index: number; qs: Question[] } {
  const index = Math.floor(Math.random() * Math.max(1, list.length));
  const questions = list[index]?.questions ?? [];
  const k = Math.min(questions.length, 3 + Math.floor(Math.random() * 2));
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return { index, qs: shuffled.slice(0, k) };
}

/** Zorluk değişince tur baştan kurulur (key ile yeniden bağlanır). */
export function FrequencyPage() {
  const level = useLevel();
  return <FrequencyRound key={level} />;
}

function FrequencyRound() {
  const { t, lang } = useI18n();
  const frequencyClips = useLevelPool(allFrequency, (c) => c.difficulty);
  const [round, setRound] = useState(() => newRound(frequencyClips));
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [prev, setPrev] = useState<{ round: typeof round; answers: string[]; checked: boolean }[]>(
    [],
  );

  if (frequencyClips.length === 0) {
    return (
      <section>
        <h1>{t('nav.frequency')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  const clip = frequencyClips[round.index]!;
  const qs = round.qs;
  const results = qs.map((q, i) => scoreAnswer(q.answer, answers[i] ?? ''));

  const goPrev = () => {
    const last = prev[prev.length - 1]!;
    setPrev(prev.slice(0, -1));
    setRound(last.round);
    setAnswers(last.answers);
    setChecked(last.checked);
  };

  const next = () => {
    setPrev([...prev, { round, answers, checked }]);
    setRound(newRound(frequencyClips));
    setAnswers([]);
    setChecked(false);
  };

  return (
    <section>
      <h1>{t('nav.frequency')}</h1>
      <p>{t('frequency.hint')}</p>
      {!checked && (
        <SegmentPlayer
          src={audioUrl(clip.audio)}
          t0={0}
          t1={clip.durationSec}
          label={t('practice.listen')}
        />
      )}
      <h2>{t('frequency.questions')}</h2>
      <ol>
        {qs.map((q, i) => (
          <li key={q.id} style={{ marginBottom: '0.5rem' }}>
            <label style={{ display: 'block' }}>
              {q.q[lang]}
              <input
                type="text"
                aria-label={`${t('frequency.yours')} ${i + 1}`}
                value={answers[i] ?? ''}
                disabled={checked}
                onChange={(e) => {
                  const copy = [...answers];
                  copy[i] = e.target.value;
                  setAnswers(copy);
                }}
                style={{ display: 'block', width: '100%', marginTop: '0.25rem' }}
              />
            </label>
            {checked && (
              <p>
                {results[i] ? t('frequency.right') : t('frequency.wrong')} —{' '}
                {t('frequency.expected')}: {q.answer}
              </p>
            )}
          </li>
        ))}
      </ol>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {!checked ? (
          <button
            type="button"
            onClick={() => {
              setChecked(true);
              const ok = results.filter(Boolean).length;
              void logAttempt({
                module: 'frequency',
                score: qs.length === 0 ? 0 : ok / qs.length,
                clipId: clip.id,
              });
            }}
          >
            {t('frequency.check')}
          </button>
        ) : (
          <button type="button" onClick={next}>
            {t('practice.next')}
          </button>
        )}
        {prev.length > 0 && (
          <button type="button" onClick={goPrev}>
            {t('practice.prev')}
          </button>
        )}
      </div>
      {checked && (
        <section>
          <h2>{t('frequency.transcript')}</h2>
          <RadioFeed
            lines={clip.lines}
            atcLabel={t('radio.atc')}
            pilotLabel={t('radio.pilot')}
            action={(line) => (
              <SegmentPlayer
                src={audioUrl(clip.audio)}
                t0={line.t0}
                t1={line.t1}
                label={t('practice.listen')}
              />
            )}
          />
          {clip.notes && <p>{clip.notes[lang]}</p>}
        </section>
      )}
    </section>
  );
}
