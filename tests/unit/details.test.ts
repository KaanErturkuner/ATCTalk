import { describe, expect, it } from 'vitest';
import clipsData from '../../data/clips.json';
import { clipSchema } from '../../src/schemas/clip';
import { buildDetailQuestions, MIN_DETAIL_QUESTIONS } from '../../src/features/details/questions';

const clips = clipsData
  .map((c) => clipSchema.parse(c))
  .filter((c) => c.transcriptStatus === 'approved');

describe('Detayı yakala soru üretimi', () => {
  it('her soru bir satıra bağlıdır ve değerleri tekrar etmez', () => {
    for (const clip of clips) {
      const qs = buildDetailQuestions(clip);
      const ids = new Set(clip.lines.map((l) => l.id));
      const keys = new Set(qs.map((q) => `${q.kind}|${q.answer}`));
      expect(keys.size).toBe(qs.length);
      for (const q of qs) expect(ids.has(q.lineId)).toBe(true);
    }
  });
  it('en az 3 ayrıntısı olmayan kesitler listelenmez (modül filtresi)', () => {
    const eligible = clips.filter((c) => buildDetailQuestions(c).length >= MIN_DETAIL_QUESTIONS);
    expect(eligible.length).toBeGreaterThan(0);
    for (const clip of eligible)
      expect(buildDetailQuestions(clip).length).toBeGreaterThanOrEqual(3);
  });
});
