import { openDB, type IDBPDatabase } from 'idb';
import type { CardState } from './leitner';

const NAME = 'atc-talk';
const STORE = 'leitner';

let db: Promise<IDBPDatabase> | undefined;
function open() {
  db ??= openDB(NAME, 1, {
    upgrade(d) {
      d.createObjectStore(STORE);
    },
  });
  return db;
}

export async function loadStates(): Promise<Record<string, CardState>> {
  const d = await open();
  const keys = await d.getAllKeys(STORE);
  const values = await d.getAll(STORE);
  return Object.fromEntries(keys.map((k, i) => [String(k), values[i] as CardState]));
}

export async function saveState(id: string, state: CardState): Promise<void> {
  const d = await open();
  await d.put(STORE, state, id);
}
