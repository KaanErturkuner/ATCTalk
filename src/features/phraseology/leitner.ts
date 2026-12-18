/** Leitner kutuları: 1, 2, 4, 8, 16 gün (docs/09). */
export const INTERVALS = [1, 2, 4, 8, 16] as const;
export const DAILY_LIMIT = 10;

export interface CardState {
  box: number;
  /** YYYY-AA-GG (UTC) */
  due: string;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "Bildim" kutuyu bir üste taşır, "Bilmedim" 1. kutuya döndürür. */
export function review(state: CardState | undefined, known: boolean, today: string): CardState {
  const box = known ? Math.min((state?.box ?? 1) + 1, INTERVALS.length) : 1;
  return { box, due: addDays(today, INTERVALS[box - 1]!) };
}

/** Bugün tekrarı gereken kartlar; önce düşük kutular, en fazla `limit` kart. */
export function dueQueue(
  ids: readonly string[],
  states: Record<string, CardState>,
  today: string,
  limit = DAILY_LIMIT,
): string[] {
  return ids
    .filter((id) => {
      const s = states[id];
      return !s || s.due <= today;
    })
    .sort((a, b) => (states[a]?.box ?? 1) - (states[b]?.box ?? 1))
    .slice(0, limit);
}
