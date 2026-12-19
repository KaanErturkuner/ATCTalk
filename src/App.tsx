import { I18nProvider } from './lib/i18n';
import { useRoute } from './lib/router';
import { Layout } from './ui/Layout';
import { ModulePage } from './ui/ModulePage';
import { HomePage } from './features/home/HomePage';
import { LibraryPage } from './features/library/LibraryPage';
import { ReadbackPage } from './features/readback/ReadbackPage';
import { DictationPage } from './features/dictation/DictationPage';
import { FrequencyPage } from './features/frequency/FrequencyPage';
import { DetailsPage } from './features/details/DetailsPage';
import { PhraseologyPage } from './features/phraseology/PhraseologyPage';
import { FlightPlanPage } from './features/flightplan/FlightPlanPage';
import { FullFlightPage } from './features/fullflight/FullFlightPage';
import { AccentSetsPage } from './features/accent/AccentSetsPage';
import { LogbookPage } from './features/logbook/LogbookPage';
import { MaydayPage } from './features/mayday/MaydayPage';

export function App() {
  return (
    <I18nProvider>
      <Shell />
    </I18nProvider>
  );
}

function Shell() {
  const route = useRoute();
  return <Layout active={route}>{renderRoute(route)}</Layout>;
}

function renderRoute(route: ReturnType<typeof useRoute>) {
  switch (route) {
    case 'home':
      return <HomePage />;
    case 'library':
      return <LibraryPage />;
    case 'readback':
      return <ReadbackPage />;
    case 'dictation':
      return <DictationPage />;
    case 'frequency':
      return <FrequencyPage />;
    case 'catch-the-details':
      return <DetailsPage />;
    case 'phraseology':
      return <PhraseologyPage />;
    case 'full-flight':
      return <FullFlightPage />;
    case 'flight-plan':
      return <FlightPlanPage />;
    case 'accent-sets':
      return <AccentSetsPage />;
    case 'logbook':
      return <LogbookPage />;
    case 'mayday-files':
      return <MaydayPage />;
    default:
      return <ModulePage route={route} />;
  }
}
