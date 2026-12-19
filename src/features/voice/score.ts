import { normalizeTokens } from '../../lib/normalize';
import type { ReadbackItem, ItemResult } from '../readback/score';

/** İki kelime birbirine yakın mı? Kısa kelimelerde tam eşleşme, uzunlarda 1–2 harf farka izin. */
function near(a: string, b: string): boolean {
  if (a === b) return true;
  const max = Math.max(a.length, b.length);
  if (max < 4) return false;
  const allowed = max <= 6 ? 1 : 2;
  return editDistance(a, b) <= allowed;
}

function editDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j]! + 1,
        cur[j - 1]! + 1,
        prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[b.length]!;
}

function containsNear(haystack: string[], needle: string[]): boolean {
  if (needle.length === 0) return false;
  for (let s = 0; s + needle.length <= haystack.length; s++) {
    if (needle.every((n, k) => near(haystack[s + k]!, n))) return true;
  }
  return false;
}

/**
 * Sesli readback için puanlama: metin puanlamasıyla aynı kurallar, ama tanıma hatalarına
 * (ör. "Axie" → "taxi") karşı kelime bazında toleranslı. Sıra önemsiz.
 */
export function scoreVoiceReadback(items: readonly ReadbackItem[], transcript: string) {
  const tokens = normalizeTokens(transcript);
  const results: ItemResult[] = items.map((item) => ({
    ...item,
    ok: containsNear(tokens, normalizeTokens(item.value)),
  }));
  const correct = results.filter((r) => r.ok).length;
  return {
    results,
    correct,
    total: items.length,
    passed: items.length > 0 && correct === items.length,
  };
}
