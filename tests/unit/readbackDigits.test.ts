import { describe, expect, it } from 'vitest';
import { scoreReadback } from '../../src/features/readback/score';

// Rakamla yazılan readback de kabul edilir: "C" = Charlie, "1154" = one one five four, pist "01" = 1.
describe('rakamlı readback', () => {
  it.each([
    [[{ type: 'taxiRoute', value: 'Charlie' }], 'taxi via C'],
    [[{ type: 'callsign', value: 'Southwest 1154' }], 'Southwest 1154'],
    [[{ type: 'callsign', value: 'Southwest 1154' }], 'southwest one one five four'],
    [[{ type: 'runway', value: '01L' }], 'runway 1 left'],
    [[{ type: 'runway', value: '1' }], 'runway 01'],
    [[{ type: 'heading', value: '070' }], 'heading 70'],
  ])('kabul edilir: %j ← %s', (items, typed) => {
    expect(scoreReadback(items, typed).passed).toBe(true);
  });
});
