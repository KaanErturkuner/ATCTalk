import type { Clip } from '../../schemas/clip';

export interface DetailQuestion {
  id: string;
  kind: string;
  q: { tr: string; en: string };
  answer: string;
  /** Cevabın geçtiği satır; sonuçta tek tıkla çalınır. */
  lineId: string;
}

/** Soru üretilen ayrıntı türleri ve soru metinleri (08 §4 ile aynı sözlük). */
const KINDS: Record<string, { tr: string; en: string }> = {
  callsign: { tr: 'Hitap edilen çağrı işareti?', en: 'Which callsign is addressed?' },
  otherCallsign: { tr: 'Başka uçağın çağrı işareti?', en: 'Which other aircraft callsign?' },
  runway: { tr: 'Pist?', en: 'Runway?' },
  frequency: { tr: 'Frekans?', en: 'Frequency?' },
  heading: { tr: 'Heading?', en: 'Heading?' },
  altitude: { tr: 'İrtifa?', en: 'Altitude?' },
  flightLevel: { tr: 'Uçuş seviyesi?', en: 'Flight level?' },
  squawk: { tr: 'Squawk kodu?', en: 'Squawk code?' },
  qnh: { tr: 'QNH?', en: 'QNH?' },
  speed: { tr: 'Hız?', en: 'Speed?' },
  atis: { tr: 'ATIS harfi?', en: 'ATIS letter?' },
  wind: { tr: 'Rüzgâr (yön/hız)?', en: 'Wind (direction/speed)?' },
  visibility: { tr: 'Görüş mesafesi?', en: 'Visibility?' },
  traffic: { tr: 'Trafik bilgisi?', en: 'Traffic information?' },
};

export const MIN_DETAIL_QUESTIONS = 3;

/** Kesitin satırlarından, her değerin ilk geçtiği satırla birlikte soru listesi. */
export function buildDetailQuestions(clip: Clip): DetailQuestion[] {
  const seen = new Set<string>();
  const out: DetailQuestion[] = [];
  for (const line of clip.lines) {
    for (const item of [...(line.details ?? []), ...(line.readbackItems ?? [])]) {
      const meta = KINDS[item.type];
      if (!meta) continue;
      const key = `${item.type}|${item.value}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: `${clip.id}-d${out.length + 1}`,
        kind: item.type,
        q: meta,
        answer: item.value,
        lineId: line.id,
      });
    }
  }
  return out;
}
