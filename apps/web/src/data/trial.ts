import type { HookSuggestion, UserId, Video } from '@mr/contracts';
import type { TrialInput } from './DataSource';

/** The video record of a new trial reel. */
export function trialVideo(videoId: string, createdAt: string, input: TrialInput & { by: UserId }): Video {
  return {
    videoId,
    createdAt,
    createdBy: input.by,
    episode: input.episode,
    styleId: 'blue',
    status: 'hook_pending',
    hookText: input.hooks[0]?.text ?? '',
    hookSource: 'ai',
    caption: '',
    postAtUk: input.postAtUk,
    trialStrategy: 'SS_PERFORMANCE',
    durationS: input.durationS,
    poster: input.poster,
    trial: input.trial,
  };
}

export const trialHooks = (videoId: string, hooks: TrialInput['hooks']): HookSuggestion[] =>
  hooks.map((h, i) => ({ videoId, rank: i + 1, text: h.text, reason: h.reason, evidenceReelIds: [] }));

/** Only a trial still waiting for its hook may change reel. */
export function retarget(v: Video, input: TrialInput): Video {
  if (!v.trial) throw new Error('Not a trial reel');
  if (v.status !== 'hook_pending') throw new Error('The hook is approved: send it back first');
  return { ...v, trial: input.trial, episode: input.episode, postAtUk: input.postAtUk, durationS: input.durationS, poster: input.poster, hookText: input.hooks[0]?.text ?? '', hookSource: 'ai' };
}
