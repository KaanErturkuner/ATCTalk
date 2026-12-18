import type { RouteId } from '../lib/router';
import { useI18n } from '../lib/i18n';

export function ModulePage({ route }: { route: RouteId }) {
  const { t } = useI18n();
  return (
    <section>
      <h1>{t(`nav.${route}`)}</h1>
      <p>{t('common.comingSoon')}</p>
    </section>
  );
}
