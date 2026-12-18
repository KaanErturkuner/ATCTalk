import { z } from 'zod';
import { bilingual, contentStatus } from './common';

export const cardCategories = [
  'numbers',
  'standard-words',
  'readback',
  'emergency',
  'taxi',
  'departure',
  'approach',
  'faa-differences',
] as const;

export const cardSchema = z.object({
  id: z.string().min(1),
  category: z.enum(cardCategories),
  phrase: z.string().min(1),
  meaning: bilingual,
  example: z.string().min(1),
  icaoNote: bilingual.optional(),
  sourceId: z.string().min(1),
  status: contentStatus,
});
export type Card = z.infer<typeof cardSchema>;
