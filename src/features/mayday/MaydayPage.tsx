import { useState } from 'react';
import casesData from '../../../data/cases.json';
import { audioUrl } from '../../lib/audioUrl';
import { logAttempt } from '../../lib/attempts';
import { useI18n } from '../../lib/i18n';
import { caseSchema, type Case } from '../../schemas/case';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreAnswer } from '../frequency/score';

const cases: Case[] = casesData.map((c) => caseSchema.parse(c));

export function MaydayPage() {
  const { t, lang } = useI18n();
  const [active, setActive] = useState<Case | null>(null);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);

  if (cases.length === 0) {
    return (
      <section>
        <h1>{t('nav.mayday-files')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  if (!active) {
    return (
      <section>
        <h1>{t('nav.mayday-files')}</h1>
        <p>{t('mayday.hint')}</p>
        <ul>
          {cases.map((c) => (
            <li key={c.id} style={{ marginBottom: '0.5rem' }}>
              <strong>{c.title[lang]}</strong> · {c.location} · {c.date}{' '}
              <button
                type="button"
                onClick={() => {
                  setActive(c);
                  setAnswer('');
                  setChecked(null);
                }}
              >
                {t('mayday.open')}
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const q = active.questions[0];
  const lineIndex = active.lines.findIndex((l) => l.id === active.breakdownLineId);
  return (
    <section>
      <h1>{active.title[lang]}</h1>
      <p>
        <strong>{t('mayday.synthetic')}</strong> · {active.location}
      </p>
      <SegmentPlayer
        src={audioUrl(active.audio)}
        t0={0}
        t1={active.durationSec}
        label={t('mayday.listenCase')}
      />
      {q && (
        <div>
          <p>{q.q[lang]}</p>
          <input
            type="text"
            aria-label={t('practice.input')}
            value={answer}
            disabled={checked !== null}
            onChange={(e) => setAnswer(e.target.value)}
            style={{ display: 'block', width: '100%' }}
          />
          {checked === null ? (
            <button
              type="button"
              onClick={() => {
                const ok =
                  scoreAnswer(q.answer.split(' / ')[0]!, answer) ||
                  scoreAnswer(q.answer.split(' / ')[1] ?? '', answer);
                setChecked(ok);
                void logAttempt({ module: 'mayday', score: ok ? 1 : 0 });
              }}
            >
              {t('practice.check')}
            </button>
          ) : (
            <p>
              {checked ? t('frequency.right') : t('frequency.wrong')} — {t('frequency.expected')}:{' '}
              {q.answer}
            </p>
          )}
        </div>
      )}
      {checked !== null && (
        <section>
          <p>{active.summary[lang]}</p>
          <h2>{t('frequency.transcript')}</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {active.lines.map((l, i) => (
              <li key={l.id} style={{ marginBottom: '0.5rem' }}>
                <SegmentPlayer
                  src={audioUrl(active.audio)}
                  t0={l.t0}
                  t1={l.t1}
                  label={t('practice.listen')}
                />{' '}
                <strong>{l.speaker}:</strong> {l.text}
                {i === lineIndex && <em> ← {t('mayday.breakdown')}</em>}
              </li>
            ))}
          </ul>
          <h2>{t('mayday.lessons')}</h2>
          <ul>
            {active.lessons[lang].map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      )}
      <p>
        <button type="button" onClick={() => setActive(null)}>
          {t('mayday.back')}
        </button>
      </p>
    </section>
  );
}
