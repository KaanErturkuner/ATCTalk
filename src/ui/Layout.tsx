import type { ReactNode } from 'react';
import { ROUTES, type RouteId } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { setLevel, useLevel, type Level } from '../lib/level';

export function Layout({ active, children }: { active: RouteId; children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const level = useLevel();
  return (
    <>
      <header>
        <a href="#/" style={{ fontWeight: 700, textDecoration: 'none' }}>
          {t('app.title')}
        </a>
        <nav aria-label="Modüller">
          <ul>
            {ROUTES.map((id) => (
              <li key={id}>
                <a
                  href={`#/${id === 'home' ? '' : id}`}
                  aria-current={id === active ? 'page' : undefined}
                >
                  {t(`nav.${id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <select
          aria-label={t('level.label')}
          value={level}
          onChange={(e) => setLevel(e.target.value as Level)}
        >
          <option value="all">{t('level.all')}</option>
          <option value="easy">{t('level.easy')}</option>
          <option value="hard">{t('level.hard')}</option>
        </select>
        <button
          type="button"
          aria-label={t('common.language')}
          onClick={() => setLang(lang === 'tr' ? 'en' : 'tr')}
        >
          {lang === 'tr' ? 'EN' : 'TR'}
        </button>
      </header>
      <main>{children}</main>
    </>
  );
}
