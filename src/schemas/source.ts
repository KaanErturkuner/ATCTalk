import { z } from 'zod';
import { isoDate } from './common';

export const sourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  publisher: z.string().min(1),
  url: z.string().url(),
  accessed: isoDate,
  kind: z.enum(['regulation', 'manual', 'report', 'recording-site']),
});
