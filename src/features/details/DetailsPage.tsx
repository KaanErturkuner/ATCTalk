import { useEffect, useState } from 'react';
import { audioUrl } from '../../lib/audioUrl';
import { approvedClips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreAnswer } from '../frequency/score';
import { buildDetailQuestions, MIN_DETAIL_QUESTIONS, type DetailQuestion } from './questions';
import type { Clip } from '../../schemas/clip';

const SECONDS_PER_QUESTION = 15;

/** Kesit ve onunla birlikte sorulacak 3–5 soru (havuzdan karışık). */
interface Round {
  clip: Clip;
  qs: DetailQuestion[];
}

const detailClips = approvedClips.filter(
  (c) => buildDetailQuestions(c).length >= MIN_DETAIL_QUESTIONS,
);

function newRound(): Round | null {
  if (detailClips.length === 0) return null;
  const clip = detailClips[Math.floor(Math.random() * detailClips.length)]!;
  const pool = buildDetailQuestions(clip).sort(() => Math.random() - 0.5);
  const k = Math.min(pool.length, 3 + Math.floor(Math.random() * 3));
  return { clip, qs: pool.slice(0, k) };
}

interface Answered {
  q: DetailQuestion;
  typed: string;
  ok: boolean;
}

export function DetailsPage() {
  const { t, lang } = useI18n();
  const [round, setRound] = useState<Round | null>(newRound);
  const [phase, setPhase] = useState<'listen' | 'questions' | 'result'>('listen');
  const [qi, setQi] = useState(0);
  const [input, setInput] = useState('');
  const [left, setLeft] = useState(SECONDS_PER_QUESTION);
  const [answers, setAnswers] = useState<Answered[]>([]);

  const submit = (typed: string) => {
    if (!round) return;
    const q = round.qs[qi]!;
    const entry = { q, typed, ok: scoreAnswer(q.answer, typed) };
    setAnswers((prev) => [...prev, entry]);
    setInput('');
    if (qi + 1 < round.qs.length) {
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

  if (!round) {
    return (
      <section>
        <h1>{t('nav.catch-the-details')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  const restart = () => {
    setRound(newRound());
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
    const q = round.qs[qi]!;
    return (
      <section>
        <h1>{t('nav.catch-the-details')}</h1>
        <p>
          {t('details.question')} {qi + 1} / {round.qs.length} — {t('details.timeLeft')}: {left}s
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
