import { z } from 'zod';

export const callsignSchema = z.object({
  icao: z.string().regex(/^[A-Z]{3}$/, 'Havayolu ICAO kodu 3 büyük harf olmalı'),
  telephony: z.string().min(1),
  sourceId: z.string().min(1),
});
