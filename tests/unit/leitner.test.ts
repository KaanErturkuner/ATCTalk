import { describe, expect, it } from 'vitest';
import { addDays, dueQueue, review } from '../../src/features/phraseology/leitner';

describe('Leitner kutuları', () => {
  it('Bildim kutuyu bir üste taşır ve aralığı uzatır', () => {
    const s1 = review(undefined, true, '2026-12-18');
    expect(s1).toEqual({ box: 2, due: '2026-12-20' });
    const s2 = review(s1, true, '2026-12-20');
    expect(s2).toEqual({ box: 3, due: '2026-12-24' });
  });
  it('Bilmedim 1. kutuya döndürür', () => {
    expect(review({ box: 4, due: '2026-12-01' }, false, '2026-12-18')).toEqual({
      box: 1,
      due: '2026-12-19',
    });
  });
  it('5. kutu üstüne çıkmaz', () => {
    expect(review({ box: 5, due: '2026-12-01' }, true, '2026-12-18').box).toBe(5);
  });
  it('bugün tekrarı gerekenler düşük kutudan başlayarak, limitle', () => {
    const states = {
      a: { box: 4, due: '2026-12-18' },
      b: { box: 1, due: '2026-12-18' },
      c: { box: 2, due: '2026-12-30' },
    };
    expect(dueQueue(['a', 'b', 'c', 'd'], states, '2026-12-18', 2)).toEqual(['b', 'd']);
  });
  it('addDays ay sonunu doğru aşar', () => {
    expect(addDays('2026-12-30', 4)).toBe('2027-01-03');
  });
});
