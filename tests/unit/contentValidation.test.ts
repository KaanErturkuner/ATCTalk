import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateContent, type ContentSet } from '../../src/lib/contentValidation';

const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(resolve('tests/fixtures', name), 'utf8'));

const airports = [
  {
    icao: 'RJTT',
    name: 'Tokyo Haneda',
    region: 'east-asia',
    phraseology: 'icao',
    liveatcVerified: true,
    positions: ['TWR'],
  },
];

function setWith(overrides: Partial<ContentSet>): ContentSet {
  return {
    airports,
    clips: [],
    scenarios: [],
    cases: [],
    phraseology: [],
    sources: [],
    callsigns: [],
    uiTr: { a: 'x' },
    uiEn: { a: 'x' },
    ...overrides,
  };
}

describe('kesit doğrulama', () => {
  it('geçerli kesit hata üretmez', () => {
    expect(validateContent(setWith({ clips: [fixture('clip-valid.json')] }))).toEqual([]);
  });

  it('bozuk kesit (kaynak, zaman aralığı, süre) hata üretir', () => {
    const errors = validateContent(setWith({ clips: [fixture('clip-broken.json')] }));
    expect(errors.some((e) => e.includes('source') || e.includes('LiveATC'))).toBe(true);
    expect(errors.some((e) => e.includes('t0, t1'))).toBe(true);
  });

  it('satır süreyi aşarsa hata verir', () => {
    const clip = { ...(fixture('clip-valid.json') as object), durationSec: 10 };
    const errors = validateContent(setWith({ clips: [clip] }));
    expect(errors.some((e) => e.includes('aşıyor'))).toBe(true);
  });

  it('onaylı kesit doğrulanmamış havalimanından olamaz', () => {
    const clip = { ...(fixture('clip-valid.json') as object), airport: 'KORD' };
    const errors = validateContent(setWith({ clips: [clip] }));
    expect(errors.some((e) => e.includes('airports.json içinde yok'))).toBe(true);
  });

  it('eksik ses dosyası onaylı kesitte hata verir', () => {
    const errors = validateContent(setWith({ clips: [fixture('clip-valid.json')] }), {
      audioExists: () => false,
    });
    expect(errors.some((e) => e.includes('ses dosyası yok'))).toBe(true);
  });
});

describe('çeviri ve kaynak doğrulama', () => {
  it('tr ve en anahtarları eşleşmezse hata verir', () => {
    const errors = validateContent(setWith({ uiTr: { a: 'x', b: 'y' }, uiEn: { a: 'x' } }));
    expect(errors).toContain('ui/en.json › "b" anahtarı eksik');
  });

  it('kaynağı olmayan kart hata verir', () => {
    const card = {
      id: 'k1',
      category: 'numbers',
      phrase: 'niner',
      meaning: { tr: 'dokuz', en: 'nine' },
      example: 'x',
      sourceId: 'yok',
      status: 'draft',
    };
    expect(validateContent(setWith({ phraseology: [card] })).join(' ')).toContain(
      'sources.json içinde yok',
    );
  });
});
