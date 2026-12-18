import { z } from 'zod';
import { bilingual, contentStatus, icao } from './common';

export const scenarioSchema = z.object({
  id: z.string().min(1),
  title: bilingual,
  airport: icao,
  pilotCallsign: z.string().min(1),
  synthetic: z.boolean(),
  steps: z.array(
    z.object({
      clip: z.string().min(1),
      line: z.string().min(1),
      task: z.enum(['readback', 'detail']),
      detail: z.string().optional(),
    }),
  ),
  status: contentStatus,
});
export type Scenario = z.infer<typeof scenarioSchema>;
