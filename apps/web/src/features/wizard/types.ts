import type { Video } from '@mr/contracts';

/** Player width: 360 px, but never taller than the window, so the sticky player card is never cut off on a short screen. */
export const PLAYER_W = 'max(220px, min(360px, calc((100vh - 170px) * 0.5625)))';

export type StepProps = {
  video: Video;
  /** True when this step was already approved: show it, but no edits. */
  readOnly: boolean;
  /** Called after the step is approved, with the updated video. */
  onDone(v: Video): void;
  onChange(v: Video): void;
};
