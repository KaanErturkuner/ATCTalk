import { useEffect, useMemo, useState } from 'react';
import airportsData from '../../../data/airports.json';
import scenariosData from '../../../data/scenarios.json';
import { audioUrl } from '../../lib/audioUrl';
import { logAttempt, listAttempts, type Attempt } from '../../lib/attempts';
import { clips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { scenarioSchema, type Scenario } from '../../schemas/scenario';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreReadback } from '../readback/score';

const scenarios: Scenario[] = scenariosData.map((s) => scenarioSchema.parse(s));
const FLIGHT_LENGTH = 5;

const cityOf = (icao: string) => airportsData.find((a) => a.icao === icao)?.city ?? icao;
const regionOf = (icao: string) => airportsData.find((a) => a.icao === icao)?.region ?? icao;

interface FlightStep {
  clip: string;
  line: string;
  airport: string;
}

/** Yalnızca transkripti onaylı kesitlerdeki ATC satırları tam uçuşa girer. */
const pool: FlightStep[] = scenarios.flatMap((s) =>
  s.steps
    .map((st) => {
      const clip = clips.find((c) => c.id === st.clip);
      return clip?.transcriptStatus === 'approved'
        ? { clip: st.clip, line: st.line, airport: clip.airport }
        : null;
    })
    .filter((x): x is FlightStep => x !== null),
);

const shuffle = <T,>(list: T[]): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

/** Rastgele uçuş: farklı bölgelerden, farklı kulelerden ve kesitlerden adımlar. */
function buildFlight(): FlightStep[] {
  const picked: FlightStep[] = [];
  const regions = new Set<string>();
  const clipsUsed = new Set<string>();
  const shuffled = shuffle(pool);
  for (const s of shuffled) {
    if (picked.length >= FLIGHT_LENGTH) break;
    if (!regions.has(regionOf(s.airport)) && !clipsUsed.has(s.clip)) {
      picked.push(s);
      regions.add(regionOf(s.airport));
      clipsUsed.add(s.clip);
    }
  }
  for (const s of shuffled) {
    if (picked.length >= FLIGHT_LENGTH) break;
    if (!clipsUsed.has(s.clip)) {
      picked.push(s);
      clipsUsed.add(s.clip);
    }
  }
  return picked;
}

const encodeRef = (steps: FlightStep[]) => steps.map((s) => `${s.clip}|${s.line}`).join(',');
const decodeRef = (ref: string): FlightStep[] =>
  ref
    .split(',')
    .map((p) => {
      const [clip, line] = p.split('|');
      const c = clips.find((x) => x.id === clip);
      return c && line ? { clip: c.id, line, airport: c.airport } : null;
    })
    .filter((x): x is FlightStep => x !== null);

interface Answer {
  typed: string;
  checked: ReturnType<typeof scoreReadback>;
}

export function FullFlightPage() {
  const { t } = useI18n();
  const [flight, setFlight] = useState<FlightStep[] | null>(null);
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<Answer['checked'] | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [history, setHistory] = useState<Attempt[]>([]);

  useEffect(() => {
    void listAttempts().then((all) => setHistory(all.filter((a) => a.module === 'scenario')));
  }, [flight]);

  const start = (steps: FlightStep[]) => {
    setFlight(steps);
    setStep(0);
    setTyped('');
    setChecked(null);
    setAnswers([]);
  };

  const current = flight?.[step];
  const clip = current ? clips.find((c) => c.id === current.clip) : undefined;
  const line = clip?.lines.find((l) => l.id === current?.line);
  // Beklenen cevap: aynı kesitte bu ATC satırından sonraki PILOT satırı
  const expectedPilot = useMemo(() => {
    if (!clip || !line) return '';
    const idx = clip.lines.indexOf(line);
    return clip.lines.slice(idx + 1).find((l) => l.speaker === 'PILOT')?.text ?? '';
  }, [clip, line]);

  if (!flight) {
    if (pool.length === 0) return <p>{t('practice.empty')}</p>;
    const mine = history.slice().reverse();
    return (
      <section>
        <h1>{t('nav.full-flight')}</h1>
        <p>{t('fullflight.hint')}</p>
        <button type="button" onClick={() => start(buildFlight())}>
          {t('fullflight.startFlight')}
        </button>

        <h2>{t('fullflight.history')}</h2>
        {mine.length === 0 ? (
          <p>{t('fullflight.noHistory')}</p>
        ) : (
          <ul>
            {mine.slice(0, 30).map((a, i) => {
              const steps = decodeRef(a.ref ?? '');
              return (
                <li key={`${a.at}-${i}`} style={{ marginBottom: '0.4rem' }}>
                  {a.at.slice(0, 16).replace('T', ' ')} ·{' '}
                  {steps.map((s) => cityOf(s.airport)).join(' → ')} · {Math.round(a.score * 100)}%{' '}
                  {steps.length > 0 && (
                    <button type="button" onClick={() => start(steps)}>
                      {t('fullflight.replay')}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    );
  }

  const finish = async (all: Answer[]) => {
    const scores = all.map((a) =>
      a.checked.total === 0 ? 0 : a.checked.correct / a.checked.total,
    );
    const avg = scores.reduce((x, y) => x + y, 0) / Math.max(1, scores.length);
    await logAttempt({ module: 'scenario', score: avg, ref: encodeRef(flight) });
  };

  if (step >= flight.length) {
    const scores = answers.map((a) =>
      a.checked.total === 0 ? 0 : a.checked.correct / a.checked.total,
    );
    const avg = scores.reduce((x, y) => x + y, 0) / Math.max(1, scores.length);
    return (
      <section>
        <h1>{t('fullflight.done')}</h1>
        <p>
          {flight.map((s) => cityOf(s.airport)).join(' → ')} · {t('fullflight.score')}:{' '}
          {Math.round(avg * 100)}%
        </p>
        <button type="button" onClick={() => start(buildFlight())}>
          {t('fullflight.startFlight')}
        </button>{' '}
        <button type="button" onClick={() => setFlight(null)}>
          {t('fullflight.back')}
        </button>
      </section>
    );
  }

  if (!clip || !line) {
    return (
      <section>
        <p>{t('fullflight.missing')}</p>
        <button type="button" onClick={() => setFlight(null)}>
          {t('fullflight.back')}
        </button>
      </section>
    );
  }

  const goPrev = () => {
    const prev = step - 1;
    setStep(prev);
    setTyped(answers[prev]?.typed ?? '');
    setChecked(answers[prev]?.checked ?? null);
  };

  return (
    <section>
      <h1>{t('nav.full-flight')}</h1>
      <p>
        {t('fullflight.step')} {step + 1} / {flight.length} · {cityOf(clip.airport)} ·{' '}
        {clip.position} · {clip.phase}
      </p>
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
        disabled={checked !== null}
        style={{ display: 'block', width: '100%', marginTop: '0.5rem' }}
      />
      {!checked ? (
        <button
          type="button"
          onClick={() => setChecked(scoreReadback(line.readbackItems ?? [], typed))}
        >
          {t('practice.check')}
        </button>
      ) : (
        <>
          <p>
            {t('practice.score')}: {checked.correct}/{checked.total}
          </p>
          <p>
            {t('fullflight.expectedPilot')}: {expectedPilot}
          </p>
          <button
            type="button"
            onClick={async () => {
              const all = [...answers.slice(0, step), { typed, checked }];
              setAnswers(all);
              setTyped('');
              setChecked(null);
              setStep(step + 1);
              if (step + 1 >= flight.length) await finish(all);
            }}
          >
            {step + 1 >= flight.length ? t('fullflight.finish') : t('practice.next')}
          </button>
        </>
      )}
      <p>
        {step > 0 && (
          <button type="button" onClick={goPrev}>
            {t('practice.prev')}
          </button>
        )}{' '}
        <button type="button" onClick={() => setFlight(null)}>
          {t('fullflight.back')}
        </button>
      </p>
    </section>
  );
}
