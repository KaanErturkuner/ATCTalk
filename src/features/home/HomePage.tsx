import { useI18n } from '../../lib/i18n';

export function HomePage() {
  const { t } = useI18n();
  return (
    <section>
      <h1>{t('home.title')}</h1>
      <p>{t('home.text')}</p>
    </section>
  );
}
