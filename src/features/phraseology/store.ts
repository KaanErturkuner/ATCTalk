import { getDb, STORE } from '../../lib/db';
import type { CardState } from './leitner';

export async function loadStates(): Promise<Record<string, CardState>> {
  const d = await getDb();
  const keys = await d.getAllKeys(STORE.leitner);
  const values = await d.getAll(STORE.leitner);
  return Object.fromEntries(keys.map((k, i) => [String(k), values[i] as CardState]));
}

export async function saveState(id: string, state: CardState): Promise<void> {
  const d = await getDb();
  await d.put(STORE.leitner, state, id);
}
