import type { HookSuggestion, Reel, StyleId, UserId, Video, Week } from '@mr/contracts';

/** The only way screens touch data. Mock now (T02); ApiDataSource → Cloudflare Worker in T12. */
export interface DataSource {
  listVideos(): Promise<Video[]>;
  getVideo(id: string): Promise<Video | undefined>;
  createVideo(input: { episode: string; styleId: StyleId; by: UserId }): Promise<Video>;
  getHookSuggestions(videoId: string): Promise<HookSuggestion[]>;
  postedHooks(): Promise<string[]>;
  updateVideo(id: string, patch: Partial<Video>): Promise<Video>;
  approve(id: string, by: UserId): Promise<Video>;
  listReels(): Promise<Reel[]>;
  listWeeks(): Promise<Week[]>;
}
