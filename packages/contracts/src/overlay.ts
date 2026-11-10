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
  /** Where the caption sits: the speaker's side, or the centre for a correct answer (as in the reference reels). */
  placement: 'left' | 'right' | 'center' | null;
};

/** What is on screen at time t. Speech sits on the speaker's side; a correct answer shows centred in green. */
export function overlayAt(edl: Edl, t: number): OverlayState {
  const score = { left: 0, right: 0 };
  for (const e of edl.scoreEvents) if (e.t <= t) score[e.side] += 1;
  const caption = edl.captions.find((c) => c.start <= t && t < c.end) ?? null;
  return {
    hookVisible: t < edl.trimIn + HOOK_SECONDS,
    score,
    caption,
    question: edl.questions.find((q) => q.start <= t && t < q.end) ?? null,
    placement: caption ? (caption.answer?.verdict === 'correct' ? 'center' : caption.speaker) : null,
  };
}
