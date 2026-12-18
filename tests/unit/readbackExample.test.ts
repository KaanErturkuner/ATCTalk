import { describe, expect, it } from 'vitest';
import { scoreReadback } from '../../src/features/readback/score';

// Kule: "November seven four niner five Hotel, turn left heading two one zero, contact departure one two one point niner."
const items = [
  { type: 'callsign', value: 'N7495H' },
  { type: 'clearance', value: 'turn left' },
  { type: 'heading', value: '210' },
  { type: 'clearance', value: 'contact departure' },
  { type: 'frequency', value: '121.9' },
];

describe('readback örneği', () => {
  it('beklenen cevap tam geçer', () => {
    const r = scoreReadback(items, 'Turn left heading 210 contact departure 121.9 N7495H');
    expect(r.passed).toBe(true);
  });
  it('yön yanlışsa geçmez', () => {
    const r = scoreReadback(items, 'Turn right heading 210 contact departure 121.9 N7495H');
    expect(r.passed).toBe(false);
  });
  it('kelime olarak yazılmış yanıt da geçer', () => {
    const r = scoreReadback(
      items,
      'turn left heading two one zero contact departure one two one point niner november seven four niner five hotel',
    );
    expect(r.passed).toBe(true);
  });
});
