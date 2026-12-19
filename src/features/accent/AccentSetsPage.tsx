import { useMemo, useState } from 'react';
import airportsData from '../../../data/airports.json';
import { audioUrl } from '../../lib/audioUrl';
import { logAttempt } from '../../lib/attempts';
import { approvedClips } from '../../lib/content';
import { useI18n } from '../../lib/i18n';
import { regions } from '../../schemas/airport';
import { SegmentPlayer } from '../../ui/SegmentPlayer';
import { scoreDictation } from '../dictation/score';

type Region = (typeof regions)[number];
const regionOf = new Map<string, Region>(
  (airportsData as { icao: string; region: Region }[]).map((a) => [a.icao, a.region]),
);

/** Bölge seti: havalimanı bölgesine göre gruplanmış onaylı satırlar (ad bölgeden gelir). */
const sets = regions
  .filter((r) => r === 'north-america') // Şimdilik yalnızca Kuzey Amerika
  .map((region) => ({
    region,
    lines: approvedClips
      .filter((c) => regionOf.get(c.airport) === region)
      .flatMap((clip) => clip.lines.map((line) => ({ clip, line }))),
  }))
  .filter((s) => s.lines.length > 0);

const pick = (n: number) => Math.floor(Math.random() * Math.max(1, n));

export function AccentSetsPage() {
  const { t } = useI18n();
  const [region, setRegion] = useState<Region | null>(null);
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number[]>([]);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState<ReturnType<typeof scoreDictation> | null>(null);

  const set = useMemo(() => sets.find((s) => s.region === region), [region]);

  if (sets.length === 0) {
    return (
      <section>
        <h1>{t('nav.accent-sets')}</h1>
        <p>{t('practice.empty')}</p>
      </section>
    );
  }

  if (!set) {
    return (
      <section>
        <h1>{t('nav.accent-sets')}</h1>
        <p>{t('accent.hint')}</p>
        <ul>
          {sets.map((s) => (
            <li key={s.region} style={{ marginBottom: '0.5rem' }}>
              <button
                type="button"
                onClick={() => {
                  setRegion(s.region);
                  setIndex(pick(s.lines.length));
                  setTyped('');
                  setResult(null);
                }}
              >
                {t(`region.${s.region}`)} ({s.lines.length})
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const { clip, line } = set.lines[index % set.lines.length]!;
  const next = () => {
    setPrev([...prev, index]);
    setIndex(pick(set.lines.length));
    setTyped('');
    setResult(null);
  };

  return (
    <section>
      <h1>{t('nav.accent-sets')}</h1>
      <p>
        {t('accent.set')}: {t(`region.${set.region}`)}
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
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
        <button
          type="button"
          onClick={async () => {
            const r = scoreDictation(line.text, typed);
            setResult(r);
            await logAttempt({
              module: 'accent',
              score: r.accuracy,
              clipId: clip.id,
              region: set.region,
            });
          }}
        >
          {t('practice.check')}
        </button>
        <button type="button" onClick={next}>
          {t('practice.next')}
        </button>
        {prev.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setIndex(prev[prev.length - 1]!);
              setPrev(prev.slice(0, -1));
              setTyped('');
              setResult(null);
            }}
          >
            {t('practice.prev')}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setRegion(null);
            setResult(null);
          }}
        >
          {t('accent.change')}
        </button>
      </div>
      {result && (
        <p>
          {t('practice.accuracy')}: {Math.round(result.accuracy * 100)}% · {t('practice.expected')}:{' '}
          {line.text}
        </p>
      )}
    </section>
  );
}
