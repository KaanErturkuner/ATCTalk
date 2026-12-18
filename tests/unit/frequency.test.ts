import { describe, expect, it } from 'vitest';
import { scoreAnswer } from '../../src/features/frequency/score';

describe('Dinle ve anla kısa cevap', () => {
  it('sayı ve pist kelimeyle yazılsa da geçer', () => {
    expect(scoreAnswer('34R', '34 right')).toBe(true);
    expect(scoreAnswer('121.9', 'one two one point niner')).toBe(true);
  });
  it('yanlış değer geçmez', () => {
    expect(scoreAnswer('34R', '34 left')).toBe(false);
  });
});
