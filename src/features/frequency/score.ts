import { containsSequence, normalizeTokens } from '../../lib/normalize';

/** Kısa cevap: beklenen değerin normalize tokenları yazılanda ardışık geçmeli (34R = 34 right). */
export function scoreAnswer(expected: string, typed: string): boolean {
  return containsSequence(normalizeTokens(typed), normalizeTokens(expected));
}
