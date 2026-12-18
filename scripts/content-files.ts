import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ContentSet } from '../src/lib/contentValidation';

export const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

const read = (rel: string): unknown => JSON.parse(readFileSync(join(root, rel), 'utf8'));

export function loadContent(): ContentSet {
  return {
    airports: read('data/airports.json'),
    clips: read('data/clips.json'),
    scenarios: read('data/scenarios.json'),
    cases: read('data/cases.json'),
    phraseology: read('data/phraseology.json'),
    sources: read('data/sources.json'),
    callsigns: read('data/callsigns.json'),
    uiTr: read('data/ui/tr.json'),
    uiEn: read('data/ui/en.json'),
  };
}

export const audioExists = (audioPath: string): boolean =>
  existsSync(join(root, 'public', audioPath));
