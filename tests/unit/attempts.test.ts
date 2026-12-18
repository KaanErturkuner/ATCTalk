import { describe, expect, it } from 'vitest';
import { summarize, type Attempt } from '../../src/lib/attempts';

const a = (module: Attempt['module'], at: string, score: number): Attempt => ({
  module,
  at,
  score,
});

describe('Logbook özeti', () => {
  it('modül bazında sayı ve ortalama', () => {
    const s = summarize(
      [a('dictation', '2026-12-18T10:00:00Z', 1), a('dictation', '2026-12-18T11:00:00Z', 0.5)],
      '2026-12-18',
    );
    expect(s.total).toBe(2);
    expect(s.byModule).toEqual([{ module: 'dictation', count: 2, avg: 0.75 }]);
  });
  it('seri ardışık günleri sayar ve boşlukta durur', () => {
    const list = [
      a('readback', '2026-12-16T08:00:00Z', 1),
      a('readback', '2026-12-17T08:00:00Z', 1),
      a('readback', '2026-12-18T08:00:00Z', 1),
      a('readback', '2026-12-14T08:00:00Z', 1),
    ];
    expect(summarize(list, '2026-12-18').streak).toBe(3);
  });
});
