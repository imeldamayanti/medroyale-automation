import type { Caption, Edl, Question } from './edl';

/** The hook box shows for this long from the first second of the cut video (edl.trimIn). */
export const HOOK_SECONDS = 3.5;

/** The still shown for approval: half a second into the cut video. */
export const firstFrameTime = (edl: Edl) => edl.trimIn + 0.5;

export type OverlayState = {
  hookVisible: boolean;
  score: { left: number; right: number };
  caption: Caption | null;
  question: Question | null;
  /** Every subtitle is centred (Imelda, 2026-11-10), whoever speaks and whatever the verdict. */
  placement: 'center' | null;
};

/** What is on screen at time t. */
export function overlayAt(edl: Edl, t: number): OverlayState {
  const score = { left: 0, right: 0 };
  for (const e of edl.scoreEvents) if (e.t <= t) score[e.side] += 1;
  const caption = edl.captions.find((c) => c.start <= t && t < c.end) ?? null;
  return {
    hookVisible: t < edl.trimIn + HOOK_SECONDS,
    score,
    caption,
    question: edl.questions.find((q) => q.start <= t && t < q.end) ?? null,
    placement: caption ? 'center' : null,
  };
}
