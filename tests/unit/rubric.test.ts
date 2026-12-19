import { describe, expect, it } from 'vitest';
import { evaluateRubric } from '../../src/features/mayday/rubric';
import { normalizeTokens } from '../../src/lib/normalize';

describe('Mayday karar puanlaması', () => {
  const concepts = [
    ['35', 'three five', 'pist'],
    ['hold short', 'dur'],
  ];
  it('birebir cevap gerekmez, kavramlar yeterli', () => {
    expect(evaluateRubric(concepts, 'Hold short').passed).toBe(false);
    expect(evaluateRubric(concepts, 'Runway three five, hold short').passed).toBe(true);
  });
  it('eksik kavram grubu kalır', () => {
    const r = evaluateRubric(concepts, 'Runway 35 left');
    expect(r.passed).toBe(false);
    expect(r.groups.map((g) => g.ok)).toEqual([true, false]);
    expect(evaluateRubric(concepts, 'runway 35 left, hold short').passed).toBe(true);
  });
  it('"take off" ve "takeoff" aynıdır', () => {
    expect(normalizeTokens('cleared for take off')).toEqual(normalizeTokens('cleared for takeoff'));
  });
});
