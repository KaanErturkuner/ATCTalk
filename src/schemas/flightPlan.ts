import { z } from 'zod';
import { icao } from './common';

// Kombinasyon şeması: bir uçuş, bir kalkış havalimanının ve bir varış havalimanının
// kesitlerinin sıralı bir birleşimidir. Her adım mevcut bir kesit kimliğine işaret eder.
export const flightPlanStep = z
  .object({
    clipId: z.string().min(1),
    position: z.string().min(1),
    phase: z.string().min(1),
  })
  .strict();

export const flightPlanSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Plan kimliği küçük harf ve tire olmalı'),
    origin: icao,
    destination: icao,
    callsign: z.string().min(1),
    steps: z.array(flightPlanStep).min(2),
  })
  .strict()
  .refine((p) => p.origin !== p.destination, {
    message: 'Kalkış ve varış aynı olamaz',
    path: ['destination'],
  });

export type FlightPlan = z.infer<typeof flightPlanSchema>;
