import { useEffect, useState } from 'react';

export const ROUTES = [
  'home',
  'library',
  'frequency',
  'dictation',
  'catch-the-details',
  'readback',
  'phraseology',
  'full-flight',
  'flight-plan',
  'mayday-files',
  'accent-sets',
  'logbook',
] as const;

export type RouteId = (typeof ROUTES)[number];

export function parseRoute(hash: string): RouteId {
  const id = hash.replace(/^#\/?/, '') || 'home';
  return (ROUTES as readonly string[]).includes(id) ? (id as RouteId) : 'home';
}

export function useRoute(): RouteId {
  const [route, setRoute] = useState<RouteId>(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
