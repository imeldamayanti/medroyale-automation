import type { Analysis, HookSuggestion, Reel, StyleId, Trial, UserId, Video, VideoPatch, VideoStatus, Week } from '@mr/contracts';

/** A Weekly plan slot as a trial reel: the reused reel, its post time and the hook drafts to start from. */
export type TrialInput = { trial: Trial; episode: string; postAtUk: string; hooks: { text: string; reason: string }[]; durationS?: number; poster?: string };

/** The only way screens touch data. Mock now (T02); ApiDataSource → Cloudflare Worker in T12. */
export interface DataSource {
  listVideos(): Promise<Video[]>;
  getVideo(id: string): Promise<Video | undefined>;
  /** `src` is a playable URL for the raw file (prototype: a browser blob URL, gone after a refresh). */
  createVideo(input: { episode: string; styleId: StyleId; by: UserId; src?: string; durationS?: number; engineId?: string }): Promise<Video>;
  /** The engine finished: fill the edit, hook ideas and corrections; status → hook_pending. */
  completeAnalysis(id: string, analysis: Analysis, transcript?: { start: number; end: number; text: string }[]): Promise<Video>;
  /** The engine failed or is skipped: continue with an empty edit; status → hook_pending. */
  continueByHand(id: string): Promise<Video>;
  /** A Weekly plan slot becomes a trial reel on the Board (status hook_pending, first draft as the hook). */
  createTrialVideo(input: TrialInput & { by: UserId }): Promise<Video>;
  /** Swap the reel of a trial that is still waiting for its hook; the hook starts over from the new drafts. */
  retargetTrial(id: string, input: TrialInput): Promise<Video>;
  getHookSuggestions(videoId: string): Promise<HookSuggestion[]>;
  /** Every hook already used on the account: reels + posted/scheduled videos. */
  postedHooks(): Promise<string[]>;
  updateVideo(id: string, patch: VideoPatch): Promise<Video>;
  /** Rejects when the video is no longer in `expected` (double click, stale tab). */
  approve(id: string, by: UserId, expected: VideoStatus): Promise<Video>;
  revise(id: string, stage: 'hook'): Promise<Video>;
  listReels(): Promise<Reel[]>;
  listWeeks(): Promise<Week[]>;
  /** Forget the cached Instagram numbers, so Recap and Calendar read them again (after "Refresh from Instagram"). */
  refreshNumbers?(): void;
}
