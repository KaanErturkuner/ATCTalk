import { z } from 'zod';
import { bilingual, contentStatus, icao, question } from './common';

export const readbackItemTypes = [
  'callsign',
  'runway',
  'clearance',
  'altitude',
  'flightLevel',
  'heading',
  'speed',
  'squawk',
  'frequency',
  'qnh',
  'route',
  'holdShort',
  'taxiRoute',
  'transitionLevel',
] as const;
export const detailTypes = [
  ...readbackItemTypes,
  'atis',
  'wind',
  'traffic',
  'visibility',
  'otherCallsign',
] as const;
export const speakers = ['ATC', 'PILOT', 'OTHER'] as const;

const item = (types: readonly [string, ...string[]]) =>
  z.object({ type: z.enum(types), value: z.string().min(1) });

export const clipLineSchema = z
  .object({
    id: z.string().min(1),
    t0: z.number().nonnegative(),
    t1: z.number().positive(),
    speaker: z.enum(speakers),
    text: z.string().min(1),
    readbackItems: z.array(item(readbackItemTypes)).optional(),
    details: z.array(item(detailTypes)).optional(),
  })
  .refine((l) => l.t0 < l.t1, { message: 't0, t1 değerinden küçük olmalı' });

export const clipSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Kesit kimliği küçük harf ve tire olmalı'),
    airport: icao,
    position: z.string().min(1),
    phase: z.string().min(1),
    recordedAt: z.string().datetime(),
    source: z.enum(['LiveATC.net', 'synthetic']),
    synthetic: z.boolean().default(false),
    audio: z
      .string()
      .regex(/^audio\/[A-Z]{4}\/[a-z0-9-]+\.mp3$/, 'Ses yolu audio/<ICAO>/<id>.mp3 olmalı'),
    durationSec: z.number().positive(),
    difficulty: z.number().int().min(1).max(5),
    transcriptStatus: contentStatus,
    status: contentStatus,
    lines: z.array(clipLineSchema).min(1),
    questions: z.array(question).default([]),
    notes: bilingual.optional(),
    tags: z.array(z.string()).default([]),
  })
  .superRefine((clip, ctx) => {
    if ((clip.source === 'synthetic') !== clip.synthetic) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['synthetic'],
        message: 'source ve synthetic birbiriyle uyumlu olmalı',
      });
    }
    const ids = new Set<string>();
    clip.lines.forEach((line, i) => {
      if (ids.has(line.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lines', i, 'id'],
          message: 'Satır kimliği tekrarlıyor',
        });
      }
      ids.add(line.id);
      if (line.t1 > clip.durationSec) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lines', i, 't1'],
          message: `t1 (${line.t1}) süreyi (${clip.durationSec}) aşıyor`,
        });
      }
    });
  });

export type Clip = z.infer<typeof clipSchema>;
