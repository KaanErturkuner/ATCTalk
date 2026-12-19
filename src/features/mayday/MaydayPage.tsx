import { useMemo, useState } from 'react';
import casesData from '../../../data/cases.json';
import { audioUrl } from '../../lib/audioUrl';
import { logAttempt } from '../../lib/attempts';
import { useI18n } from '../../lib/i18n';
import { caseSchema, type Case } from '../../schemas/case';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { evaluateRubric, type RubricResult } from './rubric';

const all: Case[] = casesData.map((c) => caseSchema.parse(c));
/** Yalnızca onaylı vakalar gösterilir (transkript onayı kuralı). */
const approved = all.filter((c) => c.status === 'approved' && c.steps.length > 0);

const ROUTES = [
  ['Istanbul', 'Ankara'],
  ['Tokyo', 'Osaka'],
  ['Dubai', 'Muscat'],
  ['Atlanta', 'Chicago'],
  ['Denver', 'Dallas'],
  ['New York', 'Boston'],
];
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]!;

interface Flight {
  from: string;
  to: string;
  pob: number;
}

function newFlight(): Flight {
  const [from, to] = pick(ROUTES) as [string, string];
  return { from, to, pob: 20 + Math.floor(Math.random() * 160) };
}

type Phase = 'idle' | 'brief' | 'listen' | 'step' | 'reveal';

export function MaydayPage() {
  const { t, lang } = useI18n();
  const [active, setActive] = useState<Case | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [stepIndex, setStepIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<RubricResult | null>(null);
  const [passes, setPasses] = useState<boolean[]>([]);

  const step = active?.steps[stepIndex];
  const score = useMemo(() => passes.filter(Boolean).length, [passes]);

  const begin = () => {
    const c = pick(approved);
    setActive(c);
    setFlight(newFlight());
    setPhase('brief');
    setStepIndex(0);
    setAnswer('');
    setResult(null);
    setPasses([]);
  };

  if (approved.length === 0) {
    return (
      <section>
        <h1>{t('nav.mayday-files')}</h1>
        <p>{t('mayday.awaiting')}</p>
      </section>
    );
  }

  if (phase === 'idle' || !active || !flight) {
    return (
      <section>
        <h1>{t('nav.mayday-files')}</h1>
        <p>{t('mayday.hint')}</p>
        <button type="button" onClick={begin}>
          {t('mayday.start')}
        </button>
      </section>
    );
  }

  const header = (
    <>
      <h1>{active.title[lang]}</h1>
      <p>
        <strong>{t('mayday.synthetic')}</strong>
      </p>
    </>
  );

  if (phase === 'brief') {
    return (
      <section>
        {header}
        <div style={{ border: '1px solid #ccc', padding: '0.75rem', borderRadius: '6px' }}>
          <p>
            <strong>{t('mayday.flight')}:</strong> {flight.from} → {flight.to} · {t('mayday.pob')}:{' '}
            {flight.pob} · {t('mayday.position')}: {active.location}
          </p>
          <p>{active.briefing?.[lang]}</p>
        </div>
        <button type="button" onClick={() => setPhase('listen')}>
          {t('mayday.toListen')}
        </button>
      </section>
    );
  }

  if (phase === 'listen') {
    return (
      <section>
        {header}
        <p>{t('mayday.listenHint')}</p>
        <SegmentPlayer
          src={audioUrl(active.audio)}
          t0={0}
          t1={active.durationSec}
          label={t('mayday.listenCase')}
        />
        <button type="button" onClick={() => setPhase('step')}>
          {t('mayday.toDecisions')}
        </button>
      </section>
    );
  }

  if (phase === 'step' && step) {
    const submit = () => {
      const r = evaluateRubric(step.concepts, answer);
      setResult(r);
      setPasses((p) => [...p, r.passed]);
    };
    const goPrev = () => {
      setStepIndex(stepIndex - 1);
      setPasses(passes.slice(0, -1));
      setAnswer('');
      setResult(null);
    };
    const next = () => {
      const last = stepIndex + 1 >= active.steps.length;
      setAnswer('');
      setResult(null);
      if (last) {
        void logAttempt({
          module: 'mayday',
          score: score / active.steps.length,
          ref: active.id,
        });
        setPhase('reveal');
      } else {
        setStepIndex(stepIndex + 1);
      }
    };
    return (
      <section>
        {header}
        <p>
          {t('mayday.decision')} {stepIndex + 1} / {active.steps.length}
        </p>
        <p>
          <strong>{step.prompt[lang]}</strong>
        </p>
        <textarea
          aria-label={t('mayday.answer')}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={result !== null}
          rows={3}
          style={{ display: 'block', width: '100%' }}
        />
        {result === null ? (
          <button type="button" onClick={submit} style={{ marginTop: '0.5rem' }}>
            {t('mayday.submit')}
          </button>
        ) : (
          <div style={{ marginTop: '0.5rem' }}>
            <p>{result.passed ? t('mayday.goodDirection') : t('mayday.missing')}</p>
            {!result.passed && (
              <ul>
                {result.groups
                  .filter((g) => !g.ok)
                  .map((g) => (
                    <li key={g.terms.join('|')}>{g.terms[0]}</li>
                  ))}
              </ul>
            )}
            <p>
              <em>{t('mayday.modelAnswer')}:</em> {step.model}
            </p>
            <p>{step.why[lang]}</p>
            <button type="button" onClick={next}>
              {stepIndex + 1 >= active.steps.length ? t('mayday.finish') : t('practice.next')}
            </button>
          </div>
        )}
        {stepIndex > 0 && (
          <button type="button" onClick={goPrev} style={{ marginTop: '0.5rem' }}>
            {t('practice.prev')}
          </button>
        )}
      </section>
    );
  }

  // reveal
  const finalScore = passes.filter(Boolean).length;
  return (
    <section>
      {header}
      <p>
        {t('practice.score')}: {finalScore} / {active.steps.length}
      </p>
      <p>{active.summary[lang]}</p>
      <h2>{t('frequency.transcript')}</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {active.lines.map((l) => (
          <li key={l.id} style={{ marginBottom: '0.5rem' }}>
            <SegmentPlayer
              src={audioUrl(active.audio)}
              t0={l.t0}
              t1={l.t1}
              label={t('practice.listen')}
            />{' '}
            <strong>{l.speaker}:</strong> {l.text}
          </li>
        ))}
      </ul>
      <h2>{t('mayday.lessons')}</h2>
      <ul>
        {active.lessons[lang].map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <button type="button" onClick={begin}>
        {t('mayday.again')}
      </button>
    </section>
  );
}
