import { normalizeTokens } from '../../lib/normalize';

/** "35" terimi "35l" belirtecine de eşleşir (pist tarafı yanıtta olabilir). */
const sameWord = (token: string, term: string) =>
  token === term || [...'lrc'].some((side) => token === term + side);

function containsTerm(tokens: string[], term: string): boolean {
  const needle = normalizeTokens(term);
  if (needle.length === 0) return false;
  for (let s = 0; s + needle.length <= tokens.length; s++) {
    if (needle.every((n, k) => sameWord(tokens[s + k]!, n))) return true;
  }
  return false;
}

export interface RubricResult {
  /** Her kavram grubu için geçti/kaldı */
  groups: { terms: string[]; ok: boolean }[];
  passed: boolean;
}

/**
 * Karar adımı puanlaması. Yanıt birebir model cevabı olmak zorunda değildir:
 * her kavram grubundan (eş anlamlılarından) en az bir terim yanıtta geçmelidir.
 */
export function evaluateRubric(
  concepts: readonly (readonly string[])[],
  answer: string,
): RubricResult {
  const tokens = normalizeTokens(answer);
  const groups = concepts.map((terms) => ({
    terms: [...terms],
    ok: terms.some((term) => containsTerm(tokens, term)),
  }));
  return { groups, passed: groups.every((g) => g.ok) };
}
