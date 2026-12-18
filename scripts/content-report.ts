import { loadContent } from './content-files';

type Statused = { status: string };
const c = loadContent();
const collections: [string, unknown][] = [
  ['Kesit', c.clips],
  ['Senaryo', c.scenarios],
  ['Vaka', c.cases],
  ['Kart', c.phraseology],
];

for (const [name, data] of collections) {
  const items = (Array.isArray(data) ? data : []) as Statused[];
  const by = (s: string) => items.filter((i) => i.status === s).length;
  console.log(
    `${name}: toplam ${items.length} · approved ${by('approved')} · reviewed ${by('reviewed')} · draft ${by('draft')}`,
  );
}
const airports = c.airports as { liveatcVerified: boolean }[];
console.log(
  `Havalimanı: ${airports.length}, LiveATC doğrulanmış: ${airports.filter((a) => a.liveatcVerified).length}`,
);
