// Sentetik kesitleri ElevenLabs ile ÖNCEDEN üretir. Uygulama çalışırken dış istek yapılmaz.
// Kullanım: npm run voice:generate            (üretir)
//           npm run voice:generate -- --dry   (yalnızca karakter sayısını gösterir)
// Girdi:  content-work/synthetic/scripts.json   Ses seçimi: scripts/voice/voices.json (bölgeye göre)
// Çıktı:  public/audio/<ICAO>/<id>.mp3 ve data/clips.json (taslak, status: draft)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { root } from '../content-files';

const API = 'https://api.elevenlabs.io/v1/text-to-speech';
const MODEL = 'eleven_multilingual_v2';
const FORMAT = 'mp3_22050_32';
const GAP = 0.8;
const MIN_DUR = 20;

interface Line {
  speaker: 'ATC' | 'PILOT';
  text: string;
  readbackItems?: unknown;
  details?: unknown;
}
interface Script {
  id: string;
  airport: string;
  position: string;
  phase: string;
  difficulty: number;
  region: string;
  recordedAt: string;
  status: string;
  tags: string[];
  notes: unknown;
  lines: Line[];
}

const dry = process.argv.includes('--dry');
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;
const voices = JSON.parse(readFileSync(join(root, 'scripts/voice/voices.json'), 'utf8')) as Record<
  string,
  Record<'ATC' | 'PILOT', string[]>
>;
const scripts = JSON.parse(
  readFileSync(join(root, 'content-work/synthetic/scripts.json'), 'utf8'),
) as Script[];
const ttsDir = join(root, 'content-work/synthetic/tts');
mkdirSync(ttsDir, { recursive: true });

const sha = (s: string) => createHash('sha1').update(s).digest('hex').slice(0, 12);

// Ses eşleşmesi: her kesit için ATC ve PILOT sesi rastgele seçilir ve kaydedilir.
// Sonraki üretimlerde aynı kesit aynı sesleri kullanır (önbellek ve kota korunur).
const voiceMapFile = join(root, 'content-work/synthetic/voice-map.json');
const voiceMap: Record<string, Record<'ATC' | 'PILOT', string>> = existsSync(voiceMapFile)
  ? JSON.parse(readFileSync(voiceMapFile, 'utf8'))
  : {};
function assignVoices(
  clipId: string,
  pool: Record<'ATC' | 'PILOT', string[]>,
): Record<'ATC' | 'PILOT', string> {
  const existing = voiceMap[clipId];
  if (existing && pool.ATC.includes(existing.ATC) && pool.PILOT.includes(existing.PILOT)) {
    return existing;
  }
  const pick = (list: string[], avoid?: string) => {
    const options = list.filter((v) => v !== avoid);
    const pool2 = options.length ? options : list;
    return pool2[Math.floor(Math.random() * pool2.length)]!;
  };
  const atc = pick(pool.ATC);
  const chosen = { ATC: atc, PILOT: pick(pool.PILOT, atc) };
  voiceMap[clipId] = chosen;
  return chosen;
}

async function tts(text: string, voiceId: string, out: string): Promise<void> {
  if (existsSync(out)) return; // önbellek: aynı metin ve ses bir daha ücretlendirilmez
  const key = process.env.ELEVENLABS_API_KEY ?? 'proxy-injected';
  const body = JSON.stringify({
    text,
    model_id: MODEL,
    voice_settings: { stability: 0.55, similarity_boost: 0.75 },
  });
  // curl: sandbox proxy'si HTTPS_PROXY üzerinden çalışır; Node fetch bu proxy'yi kullanmaz.
  try {
    execFileSync('curl', [
      '-sS',
      '-f',
      '-X',
      'POST',
      `${API}/${voiceId}?output_format=${FORMAT}`,
      '-H',
      `xi-api-key: ${key}`,
      '-H',
      'Content-Type: application/json',
      '-d',
      body,
      '-o',
      out,
    ]);
  } catch (e) {
    rmSync(out, { force: true });
    throw new Error(
      `ElevenLabs isteği başarısız (${voiceId}): ${e instanceof Error ? e.message.split('\n')[0] : e}`,
    );
  }
}

function duration(file: string): number {
  const out = execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    file,
  ]);
  return Number(out.toString().trim());
}

function ensureSilence(): string {
  const f = join(ttsDir, '_silence.mp3');
  if (!existsSync(f)) {
    execFileSync('ffmpeg', [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'lavfi',
      '-i',
      `anullsrc=r=22050:cl=mono`,
      '-t',
      String(GAP),
      '-b:a',
      '32k',
      f,
    ]);
  }
  return f;
}

interface CaseScript {
  id: string;
  title: { tr: string; en: string };
  date: string;
  location: string;
  sourceId: string;
  summary: { tr: string; en: string };
  lines: { speaker: 'ATC' | 'PILOT'; text: string; time?: string }[];
  breakdownLineId: string;
  questions: unknown[];
  lessons: { tr: string[]; en: string[] };
  status: string;
}

/** Telsiz hissi: bant sınırı (300–3400 Hz) + hafif pembe gürültü; TTS önbelleğini değiştirmez. */
function renderClip(listFile: string, out: string): void {
  execFileSync('ffmpeg', [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    listFile,
    '-f',
    'lavfi',
    '-i',
    'anoisesrc=color=pink:amplitude=0.04:sample_rate=22050',
    '-filter_complex',
    '[0:a]highpass=f=300,lowpass=f=3400,volume=1.3[v];[1:a]volume=0.6[nz];[v][nz]amix=inputs=2:duration=first:normalize=0,loudnorm[o]',
    '-map',
    '[o]',
    '-ac',
    '1',
    '-ar',
    '22050',
    '-b:a',
    '32k',
    out,
  ]);
}

/** Mayday Files vakaları: `--cases` ile content-work/synthetic/cases.json → data/cases.json, public/audio/cases/. */
async function generateCases() {
  const cases = JSON.parse(
    readFileSync(join(root, 'content-work/synthetic/cases.json'), 'utf8'),
  ) as CaseScript[];
  const pool = voices['north-america']!;
  const silence = ensureSilence();
  const outCases: unknown[] = [];
  for (const [index, c] of cases.entries()) {
    const parts: string[] = [];
    const times: { t0: number; t1: number }[] = [];
    let cursor = 0;
    for (const line of c.lines) {
      const voiceId = pool[line.speaker]![index % pool[line.speaker]!.length] as string;
      const file = join(ttsDir, `${voiceId}-${sha(line.text)}.mp3`);
      await tts(line.text, voiceId, file);
      const d = duration(file);
      times.push({ t0: round(cursor), t1: round(cursor + d) });
      parts.push(file, silence);
      cursor += d + GAP;
    }
    const total = round(cursor - GAP);
    const listFile = join(ttsDir, `${c.id}.txt`);
    writeFileSync(listFile, parts.map((p) => `file '${p}'`).join('\n'));
    const outRel = `audio/cases/${c.id}.mp3`;
    const out = join(root, 'public', outRel);
    mkdirSync(dirname(out), { recursive: true });
    renderClip(listFile, out);
    rmSync(listFile);
    outCases.push({
      ...c,
      synthetic: true,
      audio: outRel,
      durationSec: total,
      lines: c.lines.map((l, i) => ({
        id: `c${i + 1}`,
        speaker: l.speaker,
        text: l.text,
        time: mmss(times[i]!.t0),
        t0: times[i]!.t0,
        t1: times[i]!.t1,
      })),
    });
    console.log(`✓ ${c.id} (${total}s)`);
  }
  writeFileSync(join(root, 'data/cases.json'), JSON.stringify(outCases, null, 2) + '\n');
  console.log(`data/cases.json: ${outCases.length} vaka yazıldı`);
}

function mmss(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

async function main() {
  if (process.argv.includes('--cases')) return generateCases();
  const totalChars = scripts.reduce(
    (n, s) => n + s.lines.reduce((m, l) => m + l.text.length, 0),
    0,
  );
  const totalCalls = scripts.reduce((n, s) => n + s.lines.length, 0);
  console.log(`${scripts.length} kesit, ${totalCalls} satır, ${totalChars} karakter`);
  if (dry) return;

  const silence = ensureSilence();
  const clips: { id: string; [k: string]: unknown }[] = [];
  // Metin değiştiyse onay sıfırlanır: onaylanmış transkript yeni metinle geçerli sayılmaz.
  const textSame = (id: string, lines: { text: string }[]) =>
    JSON.stringify(previous.get(id)?.lines?.map((l) => l.text)) ===
    JSON.stringify(lines.map((l) => l.text));
  // Onay durumu korunur: Kaan'ın onayladığı kesitler üretimde 'draft'a dönmez.
  const prevList = JSON.parse(readFileSync(join(root, 'data/clips.json'), 'utf8')) as {
    id: string;
  }[];
  const previous = new Map<
    string,
    { status?: string; transcriptStatus?: string; questions?: unknown; lines?: { text: string }[] }
  >(
    (JSON.parse(readFileSync(join(root, 'data/clips.json'), 'utf8')) as { id: string }[]).map(
      (c) => [c.id, c as never],
    ),
  );

  for (const [index, s] of scripts.entries()) {
    if (only && !only.has(s.id)) continue;
    const pool = voices[s.region];
    if (!pool) throw new Error(`${s.id}: bölge için ses tanımı yok (${s.region})`);
    const parts: string[] = [];
    const times: { t0: number; t1: number }[] = [];
    let cursor = 0;

    const assigned = assignVoices(s.id, pool);
    for (const line of s.lines) {
      const voiceId = assigned[line.speaker];
      const file = join(ttsDir, `${voiceId}-${sha(line.text)}.mp3`);
      await tts(line.text, voiceId, file);
      const d = duration(file);
      times.push({ t0: round(cursor), t1: round(cursor + d) });
      parts.push(file, silence);
      cursor += d + GAP;
    }
    const total = round(cursor - GAP);
    if (total < MIN_DUR) throw new Error(`${s.id}: süre ${total}s, en az ${MIN_DUR}s olmalı`);

    const listFile = join(ttsDir, `${s.id}.txt`);
    writeFileSync(listFile, parts.map((p) => `file '${p}'`).join('\n'));
    const outRel = `audio/${s.airport}/${s.id}.mp3`;
    const out = join(root, 'public', outRel);
    mkdirSync(dirname(out), { recursive: true });
    renderClip(listFile, out);
    rmSync(listFile);

    clips.push({
      id: s.id,
      airport: s.airport,
      position: s.position,
      phase: s.phase,
      recordedAt: s.recordedAt,
      source: 'synthetic',
      synthetic: true,
      audio: outRel,
      durationSec: total,
      difficulty: s.difficulty,
      transcriptStatus: textSame(s.id, s.lines)
        ? (previous.get(s.id)?.transcriptStatus ?? 'draft')
        : 'draft',
      status: textSame(s.id, s.lines) ? (previous.get(s.id)?.status ?? 'draft') : 'draft',
      lines: s.lines.map((l, i) => ({
        id: `l${i + 1}`,
        t0: times[i]!.t0,
        t1: times[i]!.t1,
        speaker: l.speaker,
        text: l.text,
        ...(l.readbackItems ? { readbackItems: l.readbackItems } : {}),
        ...(l.details ? { details: l.details } : {}),
      })),
      questions: previous.get(s.id)?.questions ?? [],
      notes: s.notes,
      tags: s.tags,
    });
    console.log(`✓ ${s.id} (${total}s)`);
  }

  // --only=id,id: yalnızca bu kesitler üretilir; diğer kesitler data/clips.json'da olduğu gibi kalır.
  const finalClips = only
    ? [
        ...prevList.map((c) => clips.find((x) => x.id === c.id) ?? c),
        ...clips.filter((x) => !prevList.some((c) => c.id === x.id)),
      ]
    : clips;
  writeFileSync(voiceMapFile, JSON.stringify(voiceMap, null, 2) + '\n');
  writeFileSync(join(root, 'data/clips.json'), JSON.stringify(finalClips, null, 2) + '\n');
  console.log(`data/clips.json: ${finalClips.length} kesit yazıldı`);
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
