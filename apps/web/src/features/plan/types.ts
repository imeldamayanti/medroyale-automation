/**
 * Wire shapes of apps/engine/src/notion.ts, kept in sync by hand.
 * packages/contracts stays untouched: Notion is a temporary source (the plan retires it for a Google Sheet).
 */
export type SourceReel = {
  /** ig_media_id */
  id: string;
  /** Code in the Instagram link (/reel/<code>/). */
  code: string;
  name: string;
  caption: string;
  permalink: string;
  publishedAt: string;
  metricsUpdatedAt: string;
  views: number;
  reach: number;
  avgWatchTimeS: number | null;
  /** Share of plays skipped in the first 3 s (%). 3 s retention = 100 - skipRate. */
  skipRate: number | null;
  shares: number;
  saved: number;
  durationS: number | null;
};

export type Assignment = {
  id: string;
  title: string;
  phase: string | null;
  type: string | null;
  rank: number | null;
  weekStart: string | null;
  post: string | null;
  hook: string;
  hookChoices: string;
  whyPicked: string;
  postedUrl: string;
  note: string;
  sourceCodes: string[];
};

export type RebuildAction = 'New hook' | 'Replace first 3-5s' | 'New audio' | 'Change meme' | 'Change style';

export type PlanRow = {
  rank: number;
  title: string;
  type: 'Full' | 'Clip';
  weekStart: string;
  post: string;
  hook: string;
  hookChoices: string;
  whyPicked: string;
  rebuildActions: RebuildAction[];
};

export type PlanResult = { rank: number; action: 'created' | 'updated' | 'skipped'; pageId: string; reason?: string };

export type PlanData = { reels: SourceReel[]; assignments: Assignment[]; syncedAt: string };
