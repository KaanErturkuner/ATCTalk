import { I18nProvider } from './lib/i18n';
import { useRoute } from './lib/router';
import { Layout } from './ui/Layout';
import { ModulePage } from './ui/ModulePage';
import { HomePage } from './features/home/HomePage';

export function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}

function Shell() {
  const route = useRoute();
  return (
    <Layout active={route}>{route === 'home' ? <HomePage /> : <ModulePage route={route} />}</Layout>
  );
}
