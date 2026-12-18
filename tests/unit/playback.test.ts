import { describe, expect, it } from 'vitest';
import { activeLineIndex, loopSeek, nextRate, rewind } from '../../src/features/library/playback';

const lines = [
  { t0: 0, t1: 4 },
  { t0: 4, t1: 9 },
];

describe('oynatıcı mantığı', () => {
  it('zamanda çalan satırı bulur', () => {
    expect(activeLineIndex(lines, 0)).toBe(0);
    expect(activeLineIndex(lines, 4)).toBe(1);
    expect(activeLineIndex(lines, 9)).toBe(-1);
  });

  it('hız 0,75 / 1 / 1,25 arasında döner', () => {
    expect(nextRate(0.75)).toBe(1);
    expect(nextRate(1.25)).toBe(0.75);
    expect(nextRate(3)).toBe(1);
  });

  it('5 saniye geri, sıfırın altına inmez', () => {
    expect(rewind(12)).toBe(7);
    expect(rewind(2)).toBe(0);
  });

  it("A-B döngüsü B'de A'ya döner, geçersiz aralıkta devre dışı", () => {
    expect(loopSeek({ a: 2, b: 6 }, 6.1)).toBe(2);
    expect(loopSeek({ a: 2, b: 6 }, 5)).toBeNull();
    expect(loopSeek({ a: 6, b: 2 }, 7)).toBeNull();
    expect(loopSeek({ a: 2 }, 7)).toBeNull();
  });
});
