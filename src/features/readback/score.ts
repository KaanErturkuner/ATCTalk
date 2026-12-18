import { containsSequence, normalizeTokens } from '../../lib/normalize';

export interface ReadbackItem {
  type: string;
  value: string;
}

export interface ItemResult extends ReadbackItem {
  ok: boolean;
}

/** Her readbackItems öğesi yazılan metinde var mı? Sıra önemsiz (08 §4). */
export function scoreReadback(items: readonly ReadbackItem[], typed: string) {
  const tokens = normalizeTokens(typed);
  const results: ItemResult[] = items.map((item) => ({
    ...item,
    ok: containsSequence(tokens, normalizeTokens(item.value)),
  }));
  const correct = results.filter((r) => r.ok).length;
  return {
    results,
    correct,
    total: items.length,
    passed: items.length > 0 && correct === items.length,
  };
}
