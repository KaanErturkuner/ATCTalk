import { z } from 'zod';
import { airportSchema } from '../schemas/airport';
import { clipSchema } from '../schemas/clip';
import { scenarioSchema } from '../schemas/scenario';
import { caseSchema } from '../schemas/case';
import { cardSchema } from '../schemas/card';
import { sourceSchema } from '../schemas/source';
import { callsignSchema } from '../schemas/callsign';

export interface ContentSet {
  airports: unknown;
  clips: unknown;
  scenarios: unknown;
  cases: unknown;
  phraseology: unknown;
  sources: unknown;
  callsigns: unknown;
  uiTr: unknown;
  uiEn: unknown;
}

export interface ValidateOptions {
  /** Verilirse onaylı kesitlerin ses dosyası varlığını kontrol eder. */
  audioExists?: (audioPath: string) => boolean;
}

const uiSchema = z.record(z.string().min(1), z.string().min(1));

function duplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) dup.add(id);
    seen.add(id);
  }
  return [...dup];
}

/** Tüm içeriği şema ve çapraz referans kurallarıyla denetler. Boş dizi = geçerli. */
export function validateContent(set: ContentSet, opts: ValidateOptions = {}): string[] {
  const errors: string[] = [];

  const parse = <T>(file: string, schema: z.ZodType<T>, data: unknown): T | undefined => {
    const result = schema.safeParse(data);
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      errors.push(`${file} › ${issue.path.join('.') || '(kök)'}: ${issue.message}`);
    }
    return undefined;
  };

  const airports = parse('airports.json', z.array(airportSchema), set.airports);
  const clips = parse('clips.json', z.array(clipSchema), set.clips);
  const scenarios = parse('scenarios.json', z.array(scenarioSchema), set.scenarios);
  const cases = parse('cases.json', z.array(caseSchema), set.cases);
  const cards = parse('phraseology.json', z.array(cardSchema), set.phraseology);
  const sources = parse('sources.json', z.array(sourceSchema), set.sources);
  const callsigns = parse('callsigns.json', z.array(callsignSchema), set.callsigns);
  const uiTr = parse('ui/tr.json', uiSchema, set.uiTr);
  const uiEn = parse('ui/en.json', uiSchema, set.uiEn);

  const airportById = airports && new Map(airports.map((a) => [a.icao, a]));
  const sourceIds = sources && new Set(sources.map((s) => s.id));
  const clipById = clips && new Map(clips.map((c) => [c.id, c]));

  const checkDuplicates = (file: string, ids: string[] | undefined) => {
    if (!ids) return;
    for (const id of duplicates(ids)) errors.push(`${file} › "${id}" kimliği tekrarlıyor`);
  };
  checkDuplicates(
    'airports.json',
    airports?.map((a) => a.icao),
  );
  checkDuplicates(
    'clips.json',
    clips?.map((c) => c.id),
  );
  checkDuplicates(
    'scenarios.json',
    scenarios?.map((s) => s.id),
  );
  checkDuplicates(
    'cases.json',
    cases?.map((c) => c.id),
  );
  checkDuplicates(
    'phraseology.json',
    cards?.map((c) => c.id),
  );
  checkDuplicates(
    'sources.json',
    sources?.map((s) => s.id),
  );

  const requireSource = (file: string, id: string, sourceId: string) => {
    if (sourceIds && !sourceIds.has(sourceId)) {
      errors.push(`${file} › ${id}: kaynak "${sourceId}" sources.json içinde yok`);
    }
  };

  clips?.forEach((clip) => {
    const airport = airportById?.get(clip.airport);
    if (airportById && !airport) {
      errors.push(`clips.json › ${clip.id}: havalimanı "${clip.airport}" airports.json içinde yok`);
    }
    if (clip.status === 'approved') {
      if (clip.source === 'LiveATC.net' && airport && !airport.liveatcVerified) {
        errors.push(
          `clips.json › ${clip.id}: onaylı kesit, LiveATC'de doğrulanmamış bir havalimanından`,
        );
      }
      if (opts.audioExists && !opts.audioExists(clip.audio)) {
        errors.push(`clips.json › ${clip.id}: ses dosyası yok (${clip.audio})`);
      }
    }
  });

  scenarios?.forEach((sc) => {
    sc.steps.forEach((step, i) => {
      const clip = clipById?.get(step.clip);
      if (clipById && !clip) {
        errors.push(`scenarios.json › ${sc.id} adım ${i + 1}: kesit "${step.clip}" yok`);
      } else if (clip && !clip.lines.some((l) => l.id === step.line)) {
        errors.push(
          `scenarios.json › ${sc.id} adım ${i + 1}: satır "${step.line}" "${clip.id}" içinde yok`,
        );
      }
    });
  });

  cases?.forEach((c) => requireSource('cases.json', c.id, c.sourceId));
  cards?.forEach((c) => requireSource('phraseology.json', c.id, c.sourceId));
  callsigns?.forEach((c) => requireSource('callsigns.json', c.icao, c.sourceId));

  if (uiTr && uiEn) {
    for (const key of Object.keys(uiTr)) {
      if (!(key in uiEn)) errors.push(`ui/en.json › "${key}" anahtarı eksik`);
    }
    for (const key of Object.keys(uiEn)) {
      if (!(key in uiTr)) errors.push(`ui/tr.json › "${key}" anahtarı eksik`);
    }
  }

  return errors;
}
