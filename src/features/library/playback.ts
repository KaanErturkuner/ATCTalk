export const RATES = [0.75, 1, 1.25] as const;

export interface TimedLine {
  t0: number;
  t1: number;
}

/** Zamanda çalan satırın indeksi; hiçbiri değilse -1. */
export function activeLineIndex(lines: readonly TimedLine[], time: number): number {
  return lines.findIndex((l) => time >= l.t0 && time < l.t1);
}

export function nextRate(current: number): number {
  const i = RATES.indexOf(current as (typeof RATES)[number]);
  if (i < 0) return 1;
  return RATES[(i + 1) % RATES.length] ?? 1;
}

export function rewind(current: number, seconds = 5): number {
  return Math.max(0, current - seconds);
}

export interface AbLoop {
  a?: number;
  b?: number;
}

/** A-B döngüsü: B'ye gelince A'ya dön. Yalnızca iki uç da tanımlıysa ve A < B ise etkin. */
export function loopSeek(loop: AbLoop, time: number): number | null {
  if (loop.a === undefined || loop.b === undefined || loop.a >= loop.b) return null;
  return time >= loop.b ? loop.a : null;
}
