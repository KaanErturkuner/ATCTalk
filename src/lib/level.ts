import { useMemo, useSyncExternalStore } from 'react';

/** Zorluk seçici: kolay (1–4), zor (8–10) veya hepsi. Tercih tarayıcıda saklanır. */
export type Level = 'all' | 'easy' | 'hard';

const KEY = 'atc-talk.level';
const listeners = new Set<() => void>();

function readStored(): Level {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'easy' || v === 'hard' ? v : 'all';
  } catch {
    return 'all';
  }
}

let current: Level = readStored();

export function setLevel(level: Level): void {
  current = level;
  try {
    localStorage.setItem(KEY, level);
  } catch {
    // depolama kullanılamıyorsa seçim bu oturumda geçerli kalır
  }
  listeners.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};

export function useLevel(): Level {
  return useSyncExternalStore(subscribe, () => current);
}

export function matchesLevel(difficulty: number, level: Level): boolean {
  if (level === 'easy') return difficulty <= 4;
  if (level === 'hard') return difficulty >= 8;
  return true;
}

/** Havuzu seçili zorluğa göre süzer. */
export function useLevelPool<T>(pool: readonly T[], difficultyOf: (item: T) => number): T[] {
  const level = useLevel();
  return useMemo(
    () => pool.filter((item) => matchesLevel(difficultyOf(item), level)),
    // difficultyOf çağıran yerde sabit bir işlevdir
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pool, level],
  );
}
