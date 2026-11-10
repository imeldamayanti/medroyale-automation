import { z } from 'zod';
import { CaptionSchema, QuestionSchema, SideSchema, type Edl } from './edl';
import { findHookConflict, hookWordCount, MAX_HOOK_WORDS } from './hookRules';
import type { Video } from './video';

/**
 * What the AI engine returns for one raw video: everything it puts on screen, the hook ideas,
 * and every medical term it corrected from the speech-to-text (so a human can check them).
 */
export const AnalysisSchema = z
  .object({
    contextSummary: z.string(),
    trimIn: z.number().nonnegative(),
    trimOut: z.number().nonnegative(),
    players: z.object({ left: z.string(), right: z.string(), leftRole: z.string().optional(), rightRole: z.string().optional() }).strict(),
    questions: z.array(QuestionSchema),
    captions: z.array(CaptionSchema),
    scoreEvents: z.array(z.object({ t: z.number(), side: SideSchema }).strict()),
    sfx: z.array(z.object({ t: z.number(), kind: z.enum(['correct', 'wrong']) }).strict()),
    hooks: z.array(z.object({ text: z.string(), reason: z.string() }).strict()).min(1).max(5),
    corrections: z.array(z.object({ heard: z.string(), fixed: z.string(), at: z.number() }).strict()),
  })
  .strict();
export type Analysis = z.infer<typeof AnalysisSchema>;

export function analysisToEdl(a: Analysis, hookText: string): Edl {
  return {
    trimIn: a.trimIn,
    trimOut: a.trimOut,
    cuts: [],
    hook: { text: hookText, colorIndex: 0 },
    players: a.players,
    questions: a.questions,
    captions: a.captions,
    scoreEvents: a.scoreEvents,
    sfx: a.sfx,
  };
}

/** Flag AI hooks that break the house rules instead of silently dropping them. */
export function screenHooks(hooks: { text: string; reason: string }[], posted: string[]) {
  return hooks.map((h) => {
    const conflict = findHookConflict(h.text, posted);
    const problem = conflict ? `Already posted: “${conflict.with}”` : hookWordCount(h.text) > MAX_HOOK_WORDS ? `Over ${MAX_HOOK_WORDS} words` : null;
    return { ...h, problem };
  });
}

/** The only way out of `analyzing`. */
export function finishAnalysis(v: Video): Video {
  if (v.status !== 'analyzing') throw new Error(`Video is "${v.status}", not "analyzing"`);
  return { ...v, status: 'hook_pending' };
}
