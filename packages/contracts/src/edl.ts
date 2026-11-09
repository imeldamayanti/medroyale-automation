import { z } from 'zod';

export const SideSchema = z.enum(['left', 'right']);
export type Side = z.infer<typeof SideSchema>;

/** Every style palette has exactly 4 hook colours (indices 0–3). */
export const HOOK_PALETTE_SIZE = 4;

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

export const EdlSchema = z
  .object({
    trimIn: z.number().nonnegative(),
    trimOut: z.number().nonnegative(),
    cuts: z.array(z.object({ from: z.number(), to: z.number() }).strict()),
    hook: z.object({ text: z.string(), colorIndex: z.number().int().min(0).max(HOOK_PALETTE_SIZE - 1) }).strict(),
    players: z.object({ left: z.string(), right: z.string() }).strict(),
    captions: z.array(CaptionSchema),
    scoreEvents: z.array(z.object({ t: z.number(), side: SideSchema }).strict()),
    sfx: z.array(z.object({ t: z.number(), kind: z.enum(['correct', 'wrong']) }).strict()),
  })
  .strict();
export type Edl = z.infer<typeof EdlSchema>;
