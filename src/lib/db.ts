import { openDB, type IDBPDatabase } from 'idb';

/** Tek IndexedDB veritabanı (sürüm 2): kart kutuları, denemeler, senaryo ilerlemesi. */
export const STORE = {
  leitner: 'leitner',
  attempts: 'attempts',
  progress: 'progress',
} as const;

let db: Promise<IDBPDatabase> | undefined;

export function getDb(): Promise<IDBPDatabase> {
  db ??= openDB('atc-talk', 2, {
    upgrade(d) {
      if (!d.objectStoreNames.contains(STORE.leitner)) d.createObjectStore(STORE.leitner);
      if (!d.objectStoreNames.contains(STORE.attempts)) {
        d.createObjectStore(STORE.attempts, { autoIncrement: true });
      }
      if (!d.objectStoreNames.contains(STORE.progress)) d.createObjectStore(STORE.progress);
    },
  });
  return db;
}
