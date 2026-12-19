import type { ReactNode } from 'react';
import { ROUTES, type RouteId } from '../lib/router';
import { useI18n } from '../lib/i18n';
import { setNoiseLevel, useNoiseLevel, type NoiseLevel } from '../lib/noise';
import { setTheme, useTheme } from '../lib/theme';

export function Layout({ active, children }: { active: RouteId; children: ReactNode }) {
  const { t, lang, setLang } = useI18n();
  const noise = useNoiseLevel();
  const theme = useTheme();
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
          aria-label={t('noise.label')}
          value={noise}
          onChange={(e) => setNoiseLevel(e.target.value as NoiseLevel)}
        >
          <option value="easy">{t('noise.easy')}</option>
          <option value="medium">{t('noise.medium')}</option>
          <option value="hard">{t('noise.hard')}</option>
        </select>
        <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? t('theme.light') : t('theme.dark')}
        </button>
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
