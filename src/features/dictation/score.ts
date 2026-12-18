import { diffTokens, normalizeTokens, type DiffOp } from '../../lib/normalize';

/** Doğruluk = 1 − (düzenleme mesafesi / beklenen kelime sayısı), alt sınır 0 (07). */
export function scoreDictation(expected: string, typed: string) {
  const e = normalizeTokens(expected);
  const t = normalizeTokens(typed);
  const { ops, distance } = diffTokens(e, t);
  const accuracy = e.length === 0 ? 0 : Math.max(0, 1 - distance / e.length);
  return { accuracy, ops: ops as DiffOp[] };
}
