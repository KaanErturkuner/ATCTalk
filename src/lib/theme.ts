import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const KEY = 'atc-talk.theme';
const listeners = new Set<() => void>();

function readStored(): Theme {
  try {
    return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

let current: Theme = readStored();

function apply(): void {
  document.documentElement.dataset.theme = current;
}

apply();

export function setTheme(theme: Theme): void {
  current = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // depolama kullanılamıyorsa tema bu oturumda geçerli kalır
  }
  apply();
  listeners.forEach((f) => f());
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    () => current,
  );
}
