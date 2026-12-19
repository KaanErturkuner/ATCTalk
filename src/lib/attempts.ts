import { z } from 'zod';
import { getDb, STORE } from './db';

export const MODULES = [
  'frequency',
  'dictation',
  'readback',
  'details',
  'phraseology',
  'scenario',
  'accent',
  'mayday',
] as const;
export type Module = (typeof MODULES)[number];

export const attemptSchema = z.object({
  module: z.enum(MODULES),
  at: z.string().datetime(),
  /** 0–1 arası: doğruluk veya doğru oranı */
  score: z.number().min(0).max(1),
  clipId: z.string().optional(),
  region: z.string().optional(),
  /** Senaryo, vaka veya kesit kimliği (tekrar için) */
  ref: z.string().optional(),
});
export type Attempt = z.infer<typeof attemptSchema>;

export async function logAttempt(a: {
  module: Module;
  score: number;
  clipId?: string;
  region?: string;
  ref?: string;
}) {
  const d = await getDb();
  const attempt: Attempt = {
    ...a,
    score: Math.min(1, Math.max(0, a.score)),
    at: new Date().toISOString(),
  };
  await d.add(STORE.attempts, attempt);
}

export async function listAttempts(): Promise<Attempt[]> {
  const d = await getDb();
  return (await d.getAll(STORE.attempts)) as Attempt[];
}

/** Modül bazında deneme sayısı ve ortalama; ardışık çalışma günü serisi. */
export function summarize(list: Attempt[], today: string) {
  const byModule = new Map<Module, { count: number; sum: number }>();
  for (const a of list) {
    const cur = byModule.get(a.module) ?? { count: 0, sum: 0 };
    cur.count += 1;
    cur.sum += a.score;
    byModule.set(a.module, cur);
  }
  const days = new Set(list.map((a) => a.at.slice(0, 10)));
  let streak = 0;
  const cursor = new Date(`${today}T00:00:00Z`);
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return {
    total: list.length,
    streak,
    byModule: [...byModule.entries()].map(([m, v]) => ({
      module: m,
      count: v.count,
      avg: v.sum / v.count,
    })),
  };
}

const backupSchema = z.object({
  version: z.literal(1),
  attempts: z.array(attemptSchema),
  leitner: z.record(z.object({ box: z.number().int().min(1).max(5), due: z.string() })),
});

export async function exportBackup(): Promise<string> {
  const d = await getDb();
  const keys = await d.getAllKeys(STORE.leitner);
  const values = await d.getAll(STORE.leitner);
  const leitner = Object.fromEntries(keys.map((k, i) => [String(k), values[i]]));
  return JSON.stringify({ version: 1, attempts: await listAttempts(), leitner }, null, 2);
}

/** İçe aktarma mevcut kayıtların yerine geçer. Hatalı dosya hiçbir şey değiştirmez. */
export async function importBackup(text: string): Promise<void> {
  const data = backupSchema.parse(JSON.parse(text));
  const d = await getDb();
  const tx = d.transaction([STORE.attempts, STORE.leitner], 'readwrite');
  await tx.objectStore(STORE.attempts).clear();
  await tx.objectStore(STORE.leitner).clear();
  for (const a of data.attempts) await tx.objectStore(STORE.attempts).add(a);
  for (const [id, s] of Object.entries(data.leitner))
    await tx.objectStore(STORE.leitner).put(s, id);
  await tx.done;
}

export async function clearAll(): Promise<void> {
  const d = await getDb();
  const tx = d.transaction([STORE.attempts, STORE.leitner, STORE.progress], 'readwrite');
  await tx.objectStore(STORE.attempts).clear();
  await tx.objectStore(STORE.leitner).clear();
  await tx.objectStore(STORE.progress).clear();
  await tx.done;
}
