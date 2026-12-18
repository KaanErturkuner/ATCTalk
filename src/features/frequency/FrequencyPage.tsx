import { useState } from 'react';
import { audioUrl } from '../../lib/audioUrl';
import { frequencyClips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreAnswer } from './score';

const pick = () => Math.floor(Math.random() * Math.max(1, frequencyClips.length));

export function FrequencyPage() {
  const { t, lang } = useI18n();
  const [index, setIndex] = useState(pick);
  const [answers, setAnswers] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  if (frequencyClips.length === 0) {
    return (
      <section>
        <h1>{t('nav.frequency')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  const clip = frequencyClips[index % frequencyClips.length]!;
  const results = clip.questions.map((q, i) => scoreAnswer(q.answer, answers[i] ?? ''));

  const next = () => {
    setIndex(pick());
    setAnswers([]);
    setChecked(false);
  };

  return (
    <section>
      <h1>{t('nav.frequency')}</h1>
      <p>{t('frequency.hint')}</p>
      <SegmentPlayer
        src={audioUrl(clip.audio)}
        t0={0}
        t1={clip.durationSec}
        label={t('practice.listen')}
      />
      <h2>{t('frequency.questions')}</h2>
      <ol>
        {clip.questions.map((q, i) => (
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
          <button type="button" onClick={() => setChecked(true)}>
            {t('frequency.check')}
          </button>
        ) : (
          <button type="button" onClick={next}>
            {t('practice.next')}
          </button>
        )}
      </div>
      {checked && (
        <section>
          <h2>{t('frequency.transcript')}</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {clip.lines.map((line) => (
              <li key={line.id} style={{ marginBottom: '0.5rem' }}>
                <SegmentPlayer
                  src={audioUrl(clip.audio)}
                  t0={line.t0}
                  t1={line.t1}
                  label={t('practice.listen')}
                />{' '}
                <strong>{line.speaker}:</strong> {line.text}
              </li>
            ))}
          </ul>
          {clip.notes && <p>{clip.notes[lang]}</p>}
        </section>
      )}
    </section>
  );
}
