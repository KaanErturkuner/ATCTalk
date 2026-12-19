import { describe, expect, it } from 'vitest';
import { scoreReadback } from '../../src/features/readback/score';

// Havayolu çağrı işareti: kulenin söylediği biçim ("Delta seven three one two") readback'te de geçmeli.
const items = [
  { type: 'callsign', value: 'Delta 7312' },
  { type: 'runway', value: '35L' },
  { type: 'holdShort', value: '35L' },
];

describe('havayolu çağrı işareti readback', () => {
  it('sözel çağrı işareti ile tam readback geçer', () => {
    const r = scoreReadback(
      items,
      'Hold short of runway three five left, Delta seven three one two',
    );
    expect(r.passed).toBe(true);
  });
  it('çağrı işareti eksikse geçmez', () => {
    const r = scoreReadback(items, 'Hold short of runway three five left');
    expect(r.passed).toBe(false);
  });
});
