import { z } from 'zod';
import clipsData from '../../data/clips.json';
import { clipSchema, type Clip } from '../schemas/clip';

export const clips: Clip[] = z.array(clipSchema).parse(clipsData);

/** Yalnızca onaylı transkriptli kesitler; onaylanmamış içerik Readback/Dictation'a girmez. */
export const approvedClips = clips.filter((c) => c.transcriptStatus === 'approved');

export interface PracticeLine {
  clip: Clip;
  line: Clip['lines'][number];
}

export const readbackPool: PracticeLine[] = approvedClips.flatMap((clip) =>
  clip.lines
    .filter((line) => line.speaker === 'ATC' && (line.readbackItems?.length ?? 0) > 0)
    .map((line) => ({ clip, line })),
);

export const dictationPool: PracticeLine[] = approvedClips.flatMap((clip) =>
  clip.lines.map((line) => ({ clip, line })),
);

/** Dinle ve anla: onaylı transkriptli ve en az bir sorusu olan kesitler. */
export const frequencyClips: Clip[] = approvedClips.filter((c) => c.questions.length > 0);
