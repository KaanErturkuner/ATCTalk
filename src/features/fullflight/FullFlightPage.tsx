import { useEffect, useMemo, useState } from 'react';
import scenariosData from '../../../data/scenarios.json';
import { audioUrl } from '../../lib/audioUrl';
import { logAttempt, listAttempts, type Attempt } from '../../lib/attempts';
import { clips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { scenarioSchema, type Scenario } from '../../schemas/scenario';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreReadback } from '../readback/score';

const scenarios: Scenario[] = scenariosData.map((s) => scenarioSchema.parse(s));

/** Yalnızca tüm kesitleri onaylı senaryolar oynanır (transkript onayı kuralı). */
const playable = scenarios.filter((s) =>
  s.steps.every((st) => clips.find((c) => c.id === st.clip)?.transcriptStatus === 'approved'),
);

const pickRandom = (list: Scenario[]) => list[Math.floor(Math.random() * list.length)];

export function FullFlightPage() {
  const { t, lang } = useI18n();
  const [active, setActive] = useState<Scenario | null>(null);
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<ReturnType<typeof scoreReadback> | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [history, setHistory] = useState<Attempt[]>([]);

  useEffect(() => {
    void listAttempts().then((all) => setHistory(all.filter((a) => a.module === 'scenario')));
  }, [active]);

  const start = (s: Scenario) => {
    setActive(s);
    setStep(0);
    setTyped('');
    setChecked(null);
    setScores([]);
  };

  const current = active?.steps[step];
  const clip = current ? clips.find((c) => c.id === current.clip) : undefined;
  const line = clip?.lines.find((l) => l.id === current?.line);
  // Beklenen cevap: aynı kesitte bu ATC satırından sonraki PILOT satırı
  const expectedPilot = useMemo(() => {
    if (!clip || !line) return '';
    const idx = clip.lines.indexOf(line);
    return clip.lines.slice(idx + 1).find((l) => l.speaker === 'PILOT')?.text ?? '';
  }, [clip, line]);

  if (!active) {
    if (playable.length === 0) return <p>{t('practice.empty')}</p>;
    const mine = history.slice().reverse();
    return (
      <section>
        <h1>{t('nav.full-flight')}</h1>
        <p>{t('fullflight.hint')}</p>
        <button type="button" onClick={() => start(pickRandom(playable)!)}>
          {t('fullflight.startFlight')}
        </button>

        <h2>{t('fullflight.history')}</h2>
        {mine.length === 0 ? (
          <p>{t('fullflight.noHistory')}</p>
        ) : (
          <ul>
            {mine.slice(0, 30).map((a, i) => {
              const sc = scenarios.find((s) => s.id === a.ref);
              return (
                <li key={`${a.at}-${i}`} style={{ marginBottom: '0.4rem' }}>
                  {a.at.slice(0, 16).replace('T', ' ')} · {sc ? sc.title[lang] : a.ref} ·{' '}
                  {Math.round(a.score * 100)}%{' '}
                  {sc && playable.includes(sc) && (
                    <button type="button" onClick={() => start(sc)}>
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

  const finish = async (all: number[]) => {
    const avg = all.reduce((a, b) => a + b, 0) / Math.max(1, all.length);
    await logAttempt({ module: 'scenario', score: avg, ref: active.id });
  };

  if (step >= active.steps.length) {
    const avg = scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length);
    return (
      <section>
        <h1>{t('fullflight.done')}</h1>
        <p>
          {active.title[lang]} · {t('fullflight.score')}: {Math.round(avg * 100)}%
        </p>
        <button type="button" onClick={() => start(pickRandom(playable)!)}>
          {t('fullflight.startFlight')}
        </button>{' '}
        <button type="button" onClick={() => setActive(null)}>
          {t('fullflight.back')}
        </button>
      </section>
    );
  }

  if (!clip || !line) {
    return (
      <section>
        <p>{t('fullflight.missing')}</p>
        <button type="button" onClick={() => setActive(null)}>
          {t('fullflight.back')}
        </button>
      </section>
    );
  }

  return (
    <section>
      <h1>{active.title[lang]}</h1>
      <p>
        {t('fullflight.step')} {step + 1} / {active.steps.length} · {clip.position} · {clip.phase} ·{' '}
        {active.pilotCallsign}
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
              const s = checked.total === 0 ? 0 : checked.correct / checked.total;
              const all = [...scores, s];
              setScores(all);
              setTyped('');
              setChecked(null);
              const next = step + 1;
              setStep(next);
              if (next >= active.steps.length) await finish(all);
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
