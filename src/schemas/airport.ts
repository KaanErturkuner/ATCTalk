import { z } from 'zod';
import { icao } from './common';

export const regions = [
  'north-america',
  'middle-east',
  'east-asia',
  'europe',
  'turkiye',
  'other',
] as const;
export const phraseologyTypes = ['icao', 'faa', 'uk-caa'] as const;

export const airportSchema = z
  .object({
    icao,
    name: z.string().min(1),
    region: z.enum(regions),
    phraseology: z.enum(phraseologyTypes),
    liveatcVerified: z.boolean(),
    positions: z.array(z.string().min(1)),
  })
  .strict();

export type Airport = z.infer<typeof airportSchema>;
