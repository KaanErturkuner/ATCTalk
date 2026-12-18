import { describe, expect, it } from 'vitest';
import { parseRoute } from '../../src/lib/router';

describe('parseRoute', () => {
  it('bilinen rotaları çözer', () => {
    expect(parseRoute('#/readback')).toBe('readback');
    expect(parseRoute('#/catch-the-details')).toBe('catch-the-details');
  });
  it('boş veya bilinmeyen hash ana sayfaya düşer', () => {
    expect(parseRoute('')).toBe('home');
    expect(parseRoute('#/')).toBe('home');
    expect(parseRoute('#/yok')).toBe('home');
  });
});
