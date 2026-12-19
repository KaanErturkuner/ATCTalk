import { useEffect, useMemo, useRef, useState } from 'react';
import plansData from '../../../data/flightPlans.json';
import { audioUrl } from '../../lib/audioUrl';
import { clips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { flightPlanSchema, type FlightPlan } from '../../schemas/flightPlan';

const plans: FlightPlan[] = plansData.map((p) => flightPlanSchema.parse(p));
const origins = [...new Set(plans.map((p) => p.origin))];

/** Uçuş planı: kalkış ve varış seçilir, kesitler sırayla çalınır. Yalnızca onaylı kesitler çalınır. */
export function FlightPlanPage() {
  const { t } = useI18n();
  const [origin, setOrigin] = useState(origins[0] ?? '');
  const destinations = useMemo(
    () => plans.filter((p) => p.origin === origin).map((p) => p.destination),
    [origin],
  );
  const [destinationPick, setDestinationPick] = useState('');
  const destination = destinations.includes(destinationPick)
    ? destinationPick
    : (destinations[0] ?? '');
  const plan = plans.find((p) => p.origin === origin && p.destination === destination);

  const playable = useMemo(
    () =>
      (plan?.steps ?? [])
        .map((s) => ({ ...s, clip: clips.find((c) => c.id === s.clipId) }))
        .filter((s): s is typeof s & { clip: NonNullable<typeof s.clip> } =>
          Boolean(s.clip && s.clip.status === 'approved'),
        ),
    [plan],
  );
  const skipped = (plan?.steps.length ?? 0) - playable.length;

  const [index, setIndex] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const current = index === null ? null : (playable[index] ?? null);

  useEffect(() => {
    if (index !== null && audio.current) void audio.current.play().catch(() => setIndex(null));
  }, [index]);

  const stop = () => {
    audio.current?.pause();
    setIndex(null);
  };

  return (
    <section>
      <h1>{t('plan.title')}</h1>
      <p className="muted">{t('plan.synthetic')}</p>
      <div className="row">
        <label>
          {t('plan.from')}{' '}
          <select
            value={origin}
            onChange={(e) => {
              stop();
              setOrigin(e.target.value);
            }}
          >
            {origins.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          {t('plan.to')}{' '}
          <select
            value={destination}
            onChange={(e) => {
              stop();
              setDestinationPick(e.target.value);
            }}
          >
            {destinations.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!plan ? (
        <p>{t('plan.none')}</p>
      ) : (
        <>
          <div className="row">
            {current === null ? (
              <button type="button" disabled={playable.length === 0} onClick={() => setIndex(0)}>
                {t('plan.start')}
              </button>
            ) : (
              <>
                <button type="button" onClick={stop}>
                  {t('plan.stop')}
                </button>{' '}
                <button
                  type="button"
                  disabled={index === playable.length - 1}
                  onClick={() => setIndex((i) => (i === null ? 0 : i + 1))}
                >
                  {t('plan.next')}
                </button>
              </>
            )}
          </div>
          {skipped > 0 && <p className="muted">{t('plan.skipped')}</p>}
          <ol>
            {playable.map((s, i) => (
              <li key={`${s.clipId}-${s.position}`} aria-current={i === index ? 'step' : undefined}>
                <strong>{s.clip.airport}</strong> · {s.position} · {s.phase}
              </li>
            ))}
          </ol>
          {current && (
            <audio
              ref={audio}
              src={audioUrl(current.clip.audio)}
              preload="auto"
              onEnded={() =>
                setIndex((i) => (i !== null && i + 1 < playable.length ? i + 1 : null))
              }
            />
          )}
          {current === null && <audio ref={audio} />}
        </>
      )}
    </section>
  );
}
