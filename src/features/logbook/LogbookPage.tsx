import { useEffect, useState } from 'react';
import {
  clearAll,
  exportBackup,
  importBackup,
  listAttempts,
  summarize,
  type Attempt,
} from '../../lib/attempts';
import { useI18n } from '../../lib/i18n';

const today = () => new Date().toISOString().slice(0, 10);
const NAV_KEY = {
  frequency: 'nav.frequency',
  dictation: 'nav.dictation',
  readback: 'nav.readback',
  details: 'nav.catch-the-details',
  phraseology: 'nav.phraseology',
  scenario: 'nav.full-flight',
  accent: 'nav.accent-sets',
  mayday: 'nav.mayday-files',
} as const;

export function LogbookPage() {
  const { t } = useI18n();
  const [list, setList] = useState<Attempt[] | null>(null);
  const [msg, setMsg] = useState('');

  const load = () => listAttempts().then(setList);
  useEffect(() => {
    void load();
  }, []);

  if (list === null) return null;
  const s = summarize(list, today());

  const download = async () => {
    const blob = new Blob([await exportBackup()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `atc-talk-yedek-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section>
      <h1>{t('nav.logbook')}</h1>
      <p>{t('logbook.hint')}</p>
      <p>
        {t('logbook.total')}: {s.total} · {t('logbook.streak')}: {s.streak}
      </p>
      {s.byModule.length === 0 ? (
        <p>{t('logbook.empty')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('logbook.module')}</th>
              <th>{t('logbook.count')}</th>
              <th>{t('logbook.avg')}</th>
            </tr>
          </thead>
          <tbody>
            {s.byModule.map((m) => (
              <tr key={m.module}>
                <td>{t(NAV_KEY[m.module])}</td>
                <td>{m.count}</td>
                <td>{Math.round(m.avg * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2>{t('logbook.recent')}</h2>
      <ul>
        {list
          .slice(-20)
          .reverse()
          .map((a, i) => (
            <li key={`${a.at}-${i}`}>
              {a.at.slice(0, 16).replace('T', ' ')} · {t(NAV_KEY[a.module])} ·{' '}
              {Math.round(a.score * 100)}%
            </li>
          ))}
      </ul>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" onClick={download}>
          {t('logbook.export')}
        </button>
        <label>
          {t('logbook.import')}{' '}
          <input
            type="file"
            accept="application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                await importBackup(await file.text());
                setMsg(t('logbook.imported'));
                await load();
              } catch {
                setMsg(t('logbook.importError'));
              }
            }}
          />
        </label>
        <button
          type="button"
          onClick={async () => {
            if (!window.confirm(t('logbook.confirmClear'))) return;
            await clearAll();
            setMsg('');
            await load();
          }}
        >
          {t('logbook.clear')}
        </button>
      </div>
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}
