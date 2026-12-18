import { z } from 'zod';
import { bilingual, contentStatus, isoDate, question } from './common';

export const caseSchema = z.object({
  id: z.string().min(1),
  title: bilingual,
  date: isoDate,
  location: z.string().min(1),
  sourceId: z.string().min(1),
  summary: bilingual,
  lines: z.array(
    z.object({ speaker: z.string().min(1), text: z.string().min(1), time: z.string().min(1) }),
  ),
  breakdownLineId: z.string().min(1),
  questions: z.array(question),
  lessons: z.object({ tr: z.array(z.string()), en: z.array(z.string()) }),
  status: contentStatus,
});
