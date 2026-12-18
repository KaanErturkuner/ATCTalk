import { useEffect, useState } from 'react';
import scenariosData from '../../../data/scenarios.json';
import { audioUrl } from '../../lib/audioUrl';
import { clips } from '../../lib/content';
import { logAttempt } from '../../lib/attempts';
import { getDb, STORE } from '../../lib/db';
import { useI18n } from '../../lib/i18n';
import { scenarioSchema, type Scenario } from '../../schemas/scenario';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreReadback } from '../readback/score';

const scenarios: Scenario[] = scenariosData.map((s) => scenarioSchema.parse(s));
const progressKey = (id: string) => `scenario:${id}`;

export function FullFlightPage() {
  const { t, lang } = useI18n();
  const [active, setActive] = useState<Scenario | null>(null);
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<ReturnType<typeof scoreReadback> | null>(null);
  const [scores, setScores] = useState<number[]>([]);

  useEffect(() => {
    getDb().then(async (d) => {
      const keys = (await d.getAllKeys(STORE.progress)).map(String);
      const vals = await d.getAll(STORE.progress);
      setSaved(
        Object.fromEntries(keys.map((k, i) => [k.replace('scenario:', ''), vals[i] as number])),
      );
    });
  }, []);

  const persist = async (id: string, index: number) => {
    const d = await getDb();
    await d.put(STORE.progress, index, progressKey(id));
    setSaved((s) => ({ ...s, [id]: index }));
  };

  if (!active) {
    return (
      <section>
        <h1>{t('nav.full-flight')}</h1>
        <p>{t('fullflight.hint')}</p>
        <ul>
          {scenarios.map((s) => {
            const at = saved[s.id] ?? 0;
            return (
              <li key={s.id} style={{ marginBottom: '0.5rem' }}>
                <strong>{s.title[lang]}</strong> · {s.pilotCallsign} · {s.steps.length}{' '}
                {t('fullflight.step')}
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(s);
                      setStep(at >= s.steps.length ? 0 : at);
                      setScores([]);
                      setTyped('');
                      setChecked(null);
                    }}
                  >
                    {at > 0 && at < s.steps.length ? t('fullflight.resume') : t('fullflight.start')}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  const current = active.steps[step];
  if (!current) {
    return null;
  }
  const clip = clips.find((c) => c.id === current.clip);
  const line = clip?.lines.find((l) => l.id === current.line);
  const finished = step >= active.steps.length;

  const finishScenario = async (all: number[]) => {
    const avg = all.reduce((a, b) => a + b, 0) / Math.max(1, all.length);
    await logAttempt({ module: 'scenario', score: avg });
    await persist(active.id, active.steps.length);
  };

  if (finished) {
    return (
      <section>
        <h1>{t('fullflight.done')}</h1>
        <p>
          {t('fullflight.score')}: {Math.round(avg(scores) * 100)}%
        </p>
        <button type="button" onClick={() => setActive(null)}>
          {t('fullflight.back')}
        </button>
      </section>
    );
  }

  if (!clip || !line || !clip.lines.length) {
    return <p>{t('fullflight.missing')}</p>;
  }

  return (
    <section>
      <h1>{active.title[lang]}</h1>
      <p>
        {t('fullflight.step')} {step + 1} / {active.steps.length} · {clip.position} · {clip.phase}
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
            {t('practice.expected')}: {line.text}
          </p>
          <button
            type="button"
            onClick={async () => {
              const s = checked.total === 0 ? 0 : checked.correct / checked.total;
              const all = [...scores, s];
              setScores(all);
              setTyped('');
              setChecked(null);
              const next = step + 1;
              setStep(next);
              if (next >= active.steps.length) {
                await finishScenario(all);
              } else {
                await persist(active.id, next);
              }
            }}
          >
            {step + 1 >= active.steps.length ? t('fullflight.finish') : t('practice.next')}
          </button>
        </>
      )}
      <p>
        <button type="button" onClick={() => setActive(null)}>
          {t('fullflight.back')}
        </button>
      </p>
    </section>
  );
}

function avg(xs: number[]) {
  return xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length;
}
