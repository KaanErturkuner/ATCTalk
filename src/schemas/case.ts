import { z } from 'zod';
import { bilingual, contentStatus, isoDate, question } from './common';

export const caseSchema = z.object({
  id: z.string().min(1),
  title: bilingual,
  date: isoDate,
  audio: z.string().regex(/^audio\/cases\/[a-z0-9-]+\.mp3$/),
  durationSec: z.number().positive(),
  synthetic: z.literal(true),
  location: z.string().min(1),
  sourceId: z.string().min(1),
  summary: bilingual,
  lines: z.array(
    z.object({
      id: z.string().min(1),
      speaker: z.string().min(1),
      text: z.string().min(1),
      time: z.string().min(1),
      t0: z.number().nonnegative(),
      t1: z.number().positive(),
    }),
  ),
  breakdownLineId: z.string().min(1),
  questions: z.array(question),
  lessons: z.object({ tr: z.array(z.string()), en: z.array(z.string()) }),
  briefing: bilingual.optional(),
  /** Karar adımları: kullanıcının yanıtı her kavram grubundan en az bir terim içermeli. */
  steps: z
    .array(
      z.object({
        id: z.string().min(1),
        prompt: bilingual,
        concepts: z.array(z.array(z.string().min(1)).min(1)).min(1),
        model: z.string().min(1),
        why: bilingual,
      }),
    )
    .default([]),
  status: contentStatus,
});
export type Case = z.infer<typeof caseSchema>;
