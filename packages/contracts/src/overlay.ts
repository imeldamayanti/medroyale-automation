import type { Caption, Edl, Question } from './edl';

export const HOOK_SECONDS = 3.5;

export type OverlayState = {
  hookVisible: boolean;
  score: { left: number; right: number };
  caption: Caption | null;
  question: Question | null;
  answerPlacement: 'left' | 'right' | 'center' | null;
};

/** What is on screen at time t: correct answers move to the speaker's side, wrong ones stay centered. */
export function overlayAt(edl: Edl, t: number): OverlayState {
  const score = { left: 0, right: 0 };
  for (const e of edl.scoreEvents) if (e.t <= t) score[e.side] += 1;
  const caption = edl.captions.find((c) => c.start <= t && t < c.end) ?? null;
  const answer = caption?.answer ?? null;
  return {
    hookVisible: t < HOOK_SECONDS,
    score,
    caption,
    question: edl.questions.find((q) => q.start <= t && t < q.end) ?? null,
    answerPlacement: answer ? (answer.verdict === 'correct' ? caption!.speaker : 'center') : null,
  };
}
