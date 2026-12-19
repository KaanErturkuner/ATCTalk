// Uçuş kombinasyonlarını üretir: her kalkış havalimanının kalkış kesitleri (d01–d07) ile
// her varış havalimanının varış kesitleri (a01–a04) birleştirilir.
// Kullanım: npm run voice:plans   Çıktı: data/flightPlans.json
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../content-files';
import { flightPlanSchema, type FlightPlan } from '../../src/schemas/flightPlan';

const DEP = ['del-d01', 'gnd-d02', 'gnd-d03', 'twr-d04', 'dep-d05', 'rdr-d06', 'enr-d07'];
const ARR = ['rdr-a01', 'app-a02', 'twr-a03', 'gnd-a04'];

interface Clip {
  id: string;
  airport: string;
  position: string;
  phase: string;
  tags: string[];
}

const clips = JSON.parse(readFileSync(join(root, 'data/clips.json'), 'utf8')) as Clip[];
const byId = new Map(clips.map((c) => [c.id, c]));

// Bir havalimanının tam paketi: kimlikleri tam ve sırayla mevcut olmalı.
function packageOf(icao: string): { dep: Clip[]; arr: Clip[] } | null {
  const pre = icao.toLowerCase();
  const dep = DEP.map((s) => byId.get(`${pre}-syn-${s}`));
  const arr = ARR.map((s) => byId.get(`${pre}-syn-${s}`));
  if (dep.some((c) => !c) || arr.some((c) => !c)) return null;
  return { dep: dep as Clip[], arr: arr as Clip[] };
}

const airports = [...new Set(clips.map((c) => c.airport))];
const packages = new Map<string, { dep: Clip[]; arr: Clip[] }>();
for (const icao of airports) {
  const p = packageOf(icao);
  if (p) packages.set(icao, p);
}

const plans: FlightPlan[] = [];
for (const [origin, from] of packages) {
  for (const [destination, to] of packages) {
    if (origin === destination) continue;
    const tag = from.dep[0]!.tags.find((t) => t.startsWith('flight-')) ?? 'flight-';
    const callsign = tag.slice('flight-'.length).replace(/-/g, ' ');
    const steps = [...from.dep, ...to.arr].map((c) => ({
      clipId: c.id,
      position: c.position,
      phase: c.phase,
    }));
    const plan = flightPlanSchema.parse({
      id: `${origin.toLowerCase()}-${destination.toLowerCase()}`,
      origin,
      destination,
      callsign,
      steps,
    });
    plans.push(plan);
  }
}

writeFileSync(join(root, 'data/flightPlans.json'), JSON.stringify(plans, null, 2) + '\n');
console.log(`data/flightPlans.json: ${plans.length} plan (${packages.size} havalimanı)`);
