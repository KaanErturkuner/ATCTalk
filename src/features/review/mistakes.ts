import { dueQueue, review } from '../phraseology/leitner';
import { loadStates, saveState } from '../phraseology/store';

/** Yanlış yapılan readback satırları Leitner kutularında tutulur (kimlik: mis:kesit:satır). */
const PREFIX = 'mis:';

const today = () => new Date().toISOString().slice(0, 10);

export function mistakeId(clipId: string, lineId: string): string {
  return `${PREFIX}${clipId}:${lineId}`;
}

/** Yanlış cevap: kutu 1'e döner ve hemen tekrar kuyruğuna girer. */
export async function recordMistake(clipId: string, lineId: string): Promise<void> {
  const id = mistakeId(clipId, lineId);
  const states = await loadStates();
  await saveState(id, { ...review(states[id], false, today()), due: today() });
}

export interface DueMistake {
  id: string;
  clipId: string;
  lineId: string;
}

export async function dueMistakes(): Promise<DueMistake[]> {
  const states = await loadStates();
  const ids = Object.keys(states).filter((k) => k.startsWith(PREFIX));
  return dueQueue(ids, states, today()).map((id) => {
    const [, clipId = '', lineId = ''] = id.split(':');
    return { id, clipId, lineId };
  });
}

/** Tekrarda "Bildim" kutuyu ilerletir, "Bilmedim" 1. kutuya döndürür. */
export async function answerMistake(id: string, known: boolean): Promise<void> {
  const states = await loadStates();
  await saveState(id, review(states[id], known, today()));
}
