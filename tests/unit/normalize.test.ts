import { describe, expect, it } from 'vitest';
import { containsSequence, diffTokens, normalizeTokens } from '../../src/lib/normalize';
import { scoreReadback } from '../../src/features/readback/score';
import { scoreDictation } from '../../src/features/dictation/score';

describe('normalizeTokens', () => {
  it('sayıları ve frekansı birleştirir', () => {
    expect(normalizeTokens('one two zero decimal five')).toEqual(['120.5']);
    expect(normalizeTokens('one two one point niner')).toEqual(['121.9']);
    expect(normalizeTokens('121.9')).toEqual(['121.9']);
  });
  it('bin ve çağrı adını birleştirir', () => {
    expect(normalizeTokens('four thousand')).toEqual(['4000']);
    expect(normalizeTokens('November four five two one Bravo')).toEqual(['n4521b']);
    expect(normalizeTokens('N4521B')).toEqual(['n4521b']);
  });
  it('pist yönünü tanır', () => {
    expect(normalizeTokens('runway two six left')).toEqual(['runway', '26l']);
    expect(normalizeTokens('Runway 26L.')).toEqual(['runway', '26l']);
  });
});

describe('readback puanı', () => {
  const items = [
    { type: 'callsign', value: 'N4521B' },
    { type: 'runway', value: '26L' },
    { type: 'clearance', value: 'cleared for takeoff' },
  ];
  it('tüm öğeler doğruysa geçer, sıra önemsiz', () => {
    const r = scoreReadback(
      items,
      'Cleared for takeoff runway two six left, November four five two one Bravo',
    );
    expect(r.passed).toBe(true);
    expect(r.correct).toBe(3);
  });
  it('eksik öğeyi işaretler', () => {
    const r = scoreReadback(items, 'Runway two six left, November four five two one Bravo');
    expect(r.passed).toBe(false);
    expect(r.results.find((x) => x.type === 'clearance')?.ok).toBe(false);
  });
  it('sayısal öğe tam eşleşmeli (FL120 ≠ FL210)', () => {
    const r = scoreReadback(
      [{ type: 'flightLevel', value: '120' }],
      'climb flight level two one zero',
    );
    expect(r.passed).toBe(false);
  });
});

describe('dictation doğruluğu', () => {
  it('aynı metin %100', () => {
    expect(scoreDictation('Runway two six left', 'runway 26L').accuracy).toBe(1);
  });
  it('eksik kelime doğruluğu düşürür ve işaretlenir', () => {
    const r = scoreDictation(
      'contact tower one two one point niner',
      'contact one two one point niner',
    );
    expect(r.accuracy).toBeLessThan(1);
    expect(r.ops.some((o) => o.type === 'del' && o.expected === 'tower')).toBe(true);
  });
});

describe('yardımcılar', () => {
  it('ardışık dizi arar', () => {
    expect(containsSequence(['a', 'b', 'c'], ['b', 'c'])).toBe(true);
    expect(containsSequence(['a', 'b', 'c'], ['c', 'b'])).toBe(false);
  });
  it('düzenleme mesafesini hesaplar', () => {
    expect(diffTokens(['a', 'b'], ['a', 'b']).distance).toBe(0);
    expect(diffTokens(['a', 'b'], ['a']).distance).toBe(1);
  });
});
