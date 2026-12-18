import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateContent, type ContentSet } from '../../src/lib/contentValidation';

const data = (rel: string): unknown => JSON.parse(readFileSync(resolve(rel), 'utf8'));

describe('depodaki gerçek içerik', () => {
  it('şema ve çapraz kontrollerden geçer', () => {
    const set: ContentSet = {
      airports: data('data/airports.json'),
      clips: data('data/clips.json'),
      scenarios: data('data/scenarios.json'),
      cases: data('data/cases.json'),
      phraseology: data('data/phraseology.json'),
      sources: data('data/sources.json'),
      callsigns: data('data/callsigns.json'),
      uiTr: data('data/ui/tr.json'),
      uiEn: data('data/ui/en.json'),
    };
    expect(validateContent(set)).toEqual([]);
  });
});
