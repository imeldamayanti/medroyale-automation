import { z } from 'zod';

export const SideSchema = z.enum(['left', 'right']);
export type Side = z.infer<typeof SideSchema>;

/** Every style palette has exactly 4 hook colours (indices 0–3). */
export const HOOK_PALETTE_SIZE = 4;

/** Where a trial reel's new hook box starts: it has to cover the logo and title baked into the reel that is already on Instagram (% of the frame). */
export const TRIAL_HOOK_BOX = { top: 11, height: 15, size: 7 } as const;

export const CaptionSchema = z
  .object({
    start: z.number().nonnegative(),
    end: z.number().nonnegative(),
    text: z.string(),
    speaker: SideSchema,
    answer: z.object({ text: z.string(), verdict: z.enum(['correct', 'wrong']) }).strict().nullable(),
  })
  .strict();
export type Caption = z.infer<typeof CaptionSchema>;

/** Numbered quiz question shown centred under the players ("1. What is the first line…"). */
export const QuestionSchema = z
  .object({ start: z.number().nonnegative(), end: z.number().nonnegative(), number: z.number().int().positive(), text: z.string() })
  .strict();
export type Question = z.infer<typeof QuestionSchema>;

export const EdlSchema = z
  .object({
    trimIn: z.number().nonnegative(),
    trimOut: z.number().nonnegative(),
    cuts: z.array(z.object({ from: z.number(), to: z.number() }).strict()),
    /** `top` and `height` (% of the frame) override the style's box, e.g. to cover a title baked into a reposted reel. */
    hook: z
      .object({
        text: z.string(),
        colorIndex: z.number().int().min(0).max(HOOK_PALETTE_SIZE - 1),
        top: z.number().min(0).max(90).optional(),
        height: z.number().min(0).max(90).optional(),
        /** Text size in % of the frame width (the style's own size when left out). */
        size: z.number().min(2).max(20).optional(),
      })
      .strict(),
    /** Roles show with the names, e.g. 'F2', 'F3 (LED)', 'Registrar'. */
    players: z.object({ left: z.string(), right: z.string(), leftRole: z.string().optional(), rightRole: z.string().optional() }).strict(),
    questions: z.array(QuestionSchema),
    captions: z.array(CaptionSchema),
    scoreEvents: z.array(z.object({ t: z.number(), side: SideSchema }).strict()),
    sfx: z.array(z.object({ t: z.number(), kind: z.enum(['correct', 'wrong']) }).strict()),
  })
  .strict();
export type Edl = z.infer<typeof EdlSchema>;

/**
 * The edit of a trial reel: the whole reel that is already on Instagram, no cuts, no players, no questions, only the new
 * hook on top. The hook colour follows the plan slot so the four trials of a week do not all look the same.
 * The engine renders this edit and the web preview draws it, so the picture a person adjusts is the one that is posted.
 */
export function trialEdl(seconds: number, hookText: string, rank: number, box: { top: number; height: number; size: number } = TRIAL_HOOK_BOX): Edl {
  return EdlSchema.parse({
    trimIn: 0,
    trimOut: Math.round(seconds * 1000) / 1000,
    cuts: [],
    // The box covers the logo and title baked into the reel that is already on Instagram.
    hook: { text: hookText, colorIndex: (Math.max(1, rank) - 1) % HOOK_PALETTE_SIZE, top: box.top, height: box.height, size: box.size },
    players: { left: '', right: '' },
    questions: [],
    captions: [],
    scoreEvents: [],
    sfx: [],
  });
}
