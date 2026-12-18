import { z } from 'zod';

export const contentStatus = z.enum(['draft', 'reviewed', 'approved']);
export const icao = z.string().regex(/^[A-Z]{4}$/, 'ICAO kodu 4 büyük harf olmalı');
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tarih YYYY-AA-GG biçiminde olmalı');
export const bilingual = z.object({ tr: z.string().min(1), en: z.string().min(1) });
export const question = z.object({
  id: z.string().min(1),
  kind: z.string().min(1),
  q: bilingual,
  answer: z.string().min(1),
});
