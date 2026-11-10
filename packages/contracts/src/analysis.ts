import { z } from 'zod';
import { CaptionSchema, QuestionSchema, SideSchema, type Edl } from './edl';
import { findHookConflict, hookWordCount, MAX_HOOK_WORDS } from './hookRules';
import { stripFillers } from './transcript';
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

/**
 * What the model has to write. Everything that code can work out is left out so it costs no output tokens
 * and cannot differ between runs: the cut points, the score and the sound effects (see finalizeAnalysis).
 */
export const BrainOutputSchema = AnalysisSchema.omit({ trimIn: true, trimOut: true, scoreEvents: true, sfx: true });
export type BrainOutput = z.infer<typeof BrainOutputSchema>;

/** The video starts this long before question 1's first word. */
export const CUT_LEAD_S = 0.3;
/** The video ends this long after the last caption or question. */
export const CUT_TAIL_S = 1.5;
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Turn the model's answer into the full analysis, deterministically:
 * cut straight to question 1 (the opening is noise), drop filler words from captions,
 * and derive score events and sound effects from the verdicts.
 */
export function finalizeAnalysis(out: BrainOutput, { durationS }: { durationS: number }): Analysis {
  const trimIn = out.questions.length ? Math.max(0, round2(Math.min(...out.questions.map((q) => q.start)) - CUT_LEAD_S)) : 0;

  const captions = out.captions
    .filter((c) => c.start >= trimIn)
    .map((c) => ({ ...c, text: stripFillers(c.text) || c.answer?.text || '' }))
    .filter((c) => c.text.length > 0);
  const questions = out.questions.filter((q) => q.start >= trimIn);

  const ends = [...captions.map((c) => c.end), ...questions.map((q) => q.end)];
  const trimOut = ends.length ? Math.min(durationS, round2(Math.max(...ends) + CUT_TAIL_S)) : durationS;

  const answered = captions.filter((c) => c.answer);
  return {
    ...out,
    trimIn,
    trimOut,
    questions,
    captions,
    scoreEvents: answered.filter((c) => c.answer!.verdict === 'correct').map((c) => ({ t: c.end, side: c.speaker })),
    sfx: answered.map((c) => ({ t: c.end, kind: c.answer!.verdict })),
    corrections: out.corrections.filter((x) => x.at >= trimIn),
  };
}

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
