import type { Video } from '@mr/contracts';

export type StepProps = {
  video: Video;
  /** True when this step was already approved: show it, but no edits. */
  readOnly: boolean;
  /** Called after the step is approved, with the updated video. */
  onDone(v: Video): void;
  onChange(v: Video): void;
};
