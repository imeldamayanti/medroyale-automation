import { stepForStatus, type Video } from '@mr/contracts';

/** Where a video's card or row leads: the wizard step it is on; a finished one opens its Schedule step (details + download). */
export function videoHref(v: Pick<Video, 'videoId' | 'status'>): string {
  const step = stepForStatus(v.status);
  return step === 'done' ? `/videos/${v.videoId}/schedule` : `/videos/${v.videoId}/${step}`;
}
