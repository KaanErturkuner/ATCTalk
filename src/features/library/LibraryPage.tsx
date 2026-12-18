import { useMemo, useState } from 'react';
import clipsData from '../../../data/clips.json';
import { z } from 'zod';
import { clipSchema, type Clip } from '../../schemas/clip';
import { useI18n } from '../../lib/i18n';
import { AudioPlayer } from './AudioPlayer';

const clips: Clip[] = z.array(clipSchema).parse(clipsData);

interface Edit {
  transcriptStatus?: Clip['transcriptStatus'];
  lines: Record<string, string>;
}

export function LibraryPage() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [edits, setEdits] = useState<Record<string, Edit>>({});

  const filtered = useMemo(
    () => clips.filter((c) => c.airport.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );
  const selected = clips.find((c) => c.id === selectedId) ?? null;

  if (clips.length === 0) {
    return (
      <section>
        <h1>{t('nav.library')}</h1>
        <p>{t('library.empty')}</p>
      </section>
    );
  }

  const exportChanges = () => {
    const changes = Object.entries(edits).map(([clipId, e]) => ({
      clipId,
      ...(e.transcriptStatus ? { transcriptStatus: e.transcriptStatus } : {}),
      lines: Object.entries(e.lines).map(([id, text]) => ({ id, text })),
    }));
    const stamp = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), changes }, null, 2)],
      {
        type: 'application/json',
      },
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `review-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (!selected) {
    return (
      <section>
        <h1>{t('nav.library')}</h1>
        <label>
          {t('library.filter')} <input value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <ul>
          {filtered.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => setSelectedId(c.id)}>
                {c.airport} · {c.position} · {c.phase} · {c.durationSec}s · {c.transcriptStatus}
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const edit = edits[selected.id] ?? { lines: {} };
  const setEdit = (next: Edit) => setEdits({ ...edits, [selected.id]: next });
  const approved = (edit.transcriptStatus ?? selected.transcriptStatus) === 'approved';

  return (
    <section>
      <button type="button" onClick={() => setSelectedId(null)}>
        ← {t('library.close')}
      </button>
      <h1>{selected.id}</h1>
      <p>
        {selected.source === 'synthetic'
          ? t('library.synthetic')
          : `${t('library.source')} · ${t('library.recorded')}: ${selected.recordedAt}`}
      </p>
      {!approved && <p role="alert">{t('library.unapproved')}</p>}
      <AudioPlayer src={`/${selected.audio}`} lines={selected.lines} />
      <label style={{ display: 'flex', gap: '0.5rem', margin: '1rem 0' }}>
        <input type="checkbox" checked={review} onChange={(e) => setReview(e.target.checked)} />
        {t('library.review')}
      </label>
      {review && (
        <div>
          {selected.lines.map((line) => (
            <label key={line.id} style={{ display: 'block', marginBottom: '0.5rem' }}>
              {line.id}{' '}
              <input
                style={{ width: '70%' }}
                value={edit.lines[line.id] ?? line.text}
                onChange={(e) =>
                  setEdit({ ...edit, lines: { ...edit.lines, [line.id]: e.target.value } })
                }
              />
            </label>
          ))}
          <button type="button" onClick={() => setEdit({ ...edit, transcriptStatus: 'approved' })}>
            {t('library.approve')}
          </button>
          <button type="button" onClick={exportChanges} disabled={Object.keys(edits).length === 0}>
            {t('library.download')}
          </button>
        </div>
      )}
    </section>
  );
}
