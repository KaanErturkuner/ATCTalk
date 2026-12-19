import { useEffect, useState } from 'react';
import { audioUrl } from '../../lib/audioUrl';
import { approvedClips } from '../../lib/content';
import { useLevel, useLevelPool } from '../../lib/level';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreAnswer } from '../frequency/score';
import { logAttempt } from '../../lib/attempts';
import { buildDetailQuestions, MIN_DETAIL_QUESTIONS, type DetailQuestion } from './questions';
import type { Clip } from '../../schemas/clip';

const SECONDS_PER_QUESTION = 15;

/** Kesit ve onunla birlikte sorulacak 3–5 soru (havuzdan karışık). */
interface Round {
  clip: Clip;
  /** Dinlemeden önce gösterilen sorular. */
  qs: DetailQuestion[];
  /** Cevaplama sırası: karışık. */
  order: DetailQuestion[];
}

const detailClipsAll = approvedClips.filter(
  (c) => buildDetailQuestions(c).length >= MIN_DETAIL_QUESTIONS,
);

function newRound(list: Clip[]): Round | null {
  if (list.length === 0) return null;
  const clip = list[Math.floor(Math.random() * list.length)]!;
  const pool = buildDetailQuestions(clip).sort(() => Math.random() - 0.5);
  const k = Math.min(pool.length, 3 + Math.floor(Math.random() * 3));
  const qs = pool.slice(0, k);
  const order = [...qs].sort(() => Math.random() - 0.5);
  return { clip, qs, order };
}

interface Answered {
  q: DetailQuestion;
  typed: string;
  ok: boolean;
}

/** Zorluk değişince tur baştan kurulur (key ile yeniden bağlanır). */
export function DetailsPage() {
  const level = useLevel();
  return <DetailsRound key={level} />;
}

function DetailsRound() {
  const { t, lang } = useI18n();
  const detailClips = useLevelPool(detailClipsAll, (c) => c.difficulty);
  const [round, setRound] = useState<Round | null>(() => newRound(detailClips));
  const [phase, setPhase] = useState<'listen' | 'questions' | 'result'>('listen');
  const [qi, setQi] = useState(0);
  const [input, setInput] = useState('');
  const [left, setLeft] = useState(SECONDS_PER_QUESTION);
  const [answers, setAnswers] = useState<Answered[]>([]);

  const submit = (typed: string) => {
    if (!round) return;
    const q = round.order[qi]!;
    const entry = { q, typed, ok: scoreAnswer(q.answer, typed) };
    setAnswers((prev) => [...prev, entry]);
    setInput('');
    if (qi + 1 < round.order.length) {
      setQi(qi + 1);
      setLeft(SECONDS_PER_QUESTION);
    } else {
      setPhase('result');
    }
  };

  // Her soru için geri sayım; süre dolunca cevapsız geçer.
  useEffect(() => {
    if (phase !== 'questions') return;
    if (left <= 0) {
      submit(input);
      return;
    }
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
    // submit, qi ve input değiştiğinde yeniden kurulması gereken yerel işlevler
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left, qi]);

  useEffect(() => {
    if (phase === 'result' && round && answers.length > 0) {
      void logAttempt({
        module: 'details',
        score: answers.filter((a) => a.ok).length / answers.length,
        clipId: round.clip.id,
      });
    }
    // yalnızca sonuç ekranına geçişte bir kez kaydedilir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (!round) {
    return (
      <section>
        <h1>{t('nav.catch-the-details')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  // Önceki soru: cevaplanmış son soruya döner (answers her zaman qi uzunluğundadır).
  const goPrev = () => {
    if (qi === 0) return;
    const last = answers[qi - 1];
    setAnswers(answers.slice(0, -1));
    setQi(qi - 1);
    setInput(last?.typed ?? '');
    setLeft(SECONDS_PER_QUESTION);
  };

  const restart = () => {
    setRound(newRound(detailClips));
    setPhase('listen');
    setQi(0);
    setInput('');
    setLeft(SECONDS_PER_QUESTION);
    setAnswers([]);
  };

  if (phase === 'listen') {
    return (
      <section>
        <h1>{t('nav.catch-the-details')}</h1>
        <p>{t('details.hint')}</p>
        <h2>{t('frequency.questions')}</h2>
        <ol>
          {round.qs.map((q) => (
            <li key={q.id}>{q.q[lang]}</li>
          ))}
        </ol>
        <SegmentPlayer
          src={audioUrl(round.clip.audio)}
          t0={0}
          t1={round.clip.durationSec}
          label={t('practice.listen')}
        />
        <button
          type="button"
          onClick={() => {
            setPhase('questions');
            setLeft(SECONDS_PER_QUESTION);
          }}
        >
          {t('details.start')}
        </button>
      </section>
    );
  }

  if (phase === 'questions') {
    const q = round.order[qi]!;
    return (
      <section>
        <h1>{t('nav.catch-the-details')}</h1>
        <p>
          {t('details.question')} {qi + 1} / {round.order.length} — {t('details.timeLeft')}: {left}s
        </p>
        <p>{q.q[lang]}</p>
        <input
          type="text"
          aria-label={t('practice.input')}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit(input);
          }}
          autoFocus
          style={{ display: 'block', width: '100%' }}
        />
        <button type="button" onClick={() => submit(input)} style={{ marginTop: '0.5rem' }}>
          {t('details.submit')}
        </button>
        {qi > 0 && (
          <button
            type="button"
            onClick={goPrev}
            style={{ marginTop: '0.5rem', marginLeft: '0.5rem' }}
          >
            {t('practice.prev')}
          </button>
        )}
      </section>
    );
  }

  const score = answers.filter((a) => a.ok).length;
  return (
    <section>
      <h1>{t('details.result')}</h1>
      <p>
        {t('practice.score')}: {score} / {answers.length}
      </p>
      <ol>
        {answers.map((a) => {
          const line = round.clip.lines.find((l) => l.id === a.q.lineId)!;
          return (
            <li key={a.q.id} style={{ marginBottom: '0.75rem' }}>
              <p>
                {a.ok ? t('frequency.right') : t('frequency.wrong')} — {a.q.q[lang]}
              </p>
              <p>
                {t('frequency.yours')}: {a.typed || '—'} · {t('frequency.expected')}: {a.q.answer}
              </p>
              <SegmentPlayer
                src={audioUrl(round.clip.audio)}
                t0={line.t0}
                t1={line.t1}
                label={t('details.playLine')}
              />
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={restart}>
        {t('practice.next')}
      </button>
    </section>
  );
}
