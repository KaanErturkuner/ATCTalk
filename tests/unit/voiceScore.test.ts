import { describe, expect, it } from 'vitest';
import { scoreVoiceReadback } from '../../src/features/voice/score';

const items = [
  { type: 'callsign', value: 'N7312A' },
  { type: 'runway', value: '35L' },
  { type: 'holdShort', value: '35L' },
];

describe('sesli readback puanlama', () => {
  it('tanıma hatasız metin geçer', () => {
    expect(
      scoreVoiceReadback(items, 'Hold short runway 35 left, November 7-3-1-2 Alpha').passed,
    ).toBe(true);
  });
  it('küçük harf hatasını tolere eder (ör. Alfa)', () => {
    expect(
      scoreVoiceReadback(items, 'Hold short runway 35 left, November seven three one two Alfa')
        .passed,
    ).toBe(true);
  });
  it('eksik öğe geçmez', () => {
    const r = scoreVoiceReadback(items, 'November 7-3-1-2 Alpha, hold short');
    expect(r.passed).toBe(false);
    expect(r.correct).toBe(1);
  });
});
