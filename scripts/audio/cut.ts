// Kesme listesini (CSV) ffmpeg ile MP3 kesitlere çevirir.
// Kullanım: npm run audio:cut -- content-work/cutlists/<dosya>.csv
// Ham kayıt: content-work/raw/<ICAO>/<raw> (git dışı, Kaan indirir).
// Çıktı: public/audio/<ICAO>/<clipId>.mp3 (mono, 22.05 kHz, 32 kbps, loudnorm)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { root } from '../content-files';

const HEADER = [
  'raw',
  'airport',
  'position',
  'recordedAt',
  'clipId',
  'start',
  'end',
  'phase',
  'difficulty',
  'note',
];
const MIN_SEC = 20;
const MAX_SEC = 180;

interface Row {
  raw: string;
  airport: string;
  position: string;
  recordedAt: string;
  clipId: string;
  start: number;
  end: number;
  phase: string;
  difficulty: number;
  note: string;
  line: number;
}

export function parseCutlist(text: string): Row[] {
  const [headerLine, ...lines] = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (!headerLine || headerLine.split(',').join(',') !== HEADER.join(',')) {
    throw new Error(`Başlık satırı beklenen değil. Beklenen: ${HEADER.join(',')}`);
  }
  return lines.map((raw, i) => {
    const c = raw.split(',');
    // Not alanı virgül içerebilir: son alan kalan kısmın tamamıdır.
    const note = c.slice(9).join(',');
    return {
      raw: c[0] ?? '',
      airport: c[1] ?? '',
      position: c[2] ?? '',
      recordedAt: c[3] ?? '',
      clipId: c[4] ?? '',
      start: Number(c[5]),
      end: Number(c[6]),
      phase: c[7] ?? '',
      difficulty: Number(c[8]),
      note,
      line: i + 2,
    };
  });
}

export function checkRow(row: Row): string[] {
  const errs: string[] = [];
  const at = `satır ${row.line} (${row.clipId})`;
  if (!/^[A-Z]{4}$/.test(row.airport)) errs.push(`${at}: havalimanı ICAO olmalı`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.clipId)) errs.push(`${at}: kesit kimliği geçersiz`);
  if (
    !Number.isFinite(row.start) ||
    !Number.isFinite(row.end) ||
    row.start < 0 ||
    row.end <= row.start
  ) {
    errs.push(`${at}: start < end ve sayısal olmalı`);
  }
  const dur = row.end - row.start;
  if (dur < MIN_SEC || dur > MAX_SEC)
    errs.push(`${at}: süre ${dur}s, ${MIN_SEC}–${MAX_SEC}s aralığında olmalı`);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(row.recordedAt))
    errs.push(`${at}: recordedAt UTC ISO olmalı`);
  if (!row.raw) errs.push(`${at}: raw dosya adı boş`);
  return errs;
}

export function cutArgs(rawPath: string, outPath: string, start: number, end: number): string[] {
  return [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-ss',
    String(start),
    '-i',
    rawPath,
    '-t',
    String(end - start),
    '-vn',
    '-ac',
    '1',
    '-ar',
    '22050',
    '-b:a',
    '32k',
    '-af',
    'loudnorm',
    '-codec:a',
    'libmp3lame',
    outPath,
  ];
}

function main() {
  const listArg = process.argv[2];
  if (!listArg) {
    console.error('Kullanım: npm run audio:cut -- <cutlist.csv>');
    process.exit(2);
  }
  const rows = parseCutlist(readFileSync(resolve(listArg), 'utf8'));
  const errors = rows.flatMap(checkRow);
  if (errors.length > 0) {
    console.error(errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }

  for (const row of rows) {
    const rawPath = join(root, 'content-work/raw', row.airport, row.raw);
    if (!existsSync(rawPath)) {
      console.error(`Ham dosya yok: content-work/raw/${row.airport}/${row.raw}`);
      process.exit(1);
    }
    const outPath = join(root, 'public/audio', row.airport, `${row.clipId}.mp3`);
    mkdirSync(dirname(outPath), { recursive: true });
    execFileSync('ffmpeg', cutArgs(rawPath, outPath, row.start, row.end), { stdio: 'inherit' });
    console.log(`✓ public/audio/${row.airport}/${row.clipId}.mp3`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
