import {
  advance, analysisToEdl, finishAnalysis, revise, screenHooks,
  type Analysis, type HookSuggestion, type Reel, type StyleId, type UserId, type Video, type VideoPatch, type VideoStatus, type Week,
} from '@mr/contracts';
import { usedHooks } from '../features/plan/hooks';
import { matchAssignments, median, retention3s, weekStartOf } from '../features/plan/plan';
import type { PlanData } from '../features/plan/types';
import { parsePlayers } from '../lib/players';
import { isoToUkWall, ukWallToIso } from '../lib/time';
import type { DataSource, TrialInput } from './DataSource';
import { retarget, trialHooks, trialVideo } from './trial';

/** One video record and its hook suggestions: what the engine's store keeps per video. */
export type StoredVideo = { video: Video; hooks: HookSuggestion[] };

/** Where the live data comes from: the engine's store for videos, and the real Instagram numbers (Notion today). */
export interface LiveBackend {
  loadVideos(): Promise<StoredVideo[]>;
  saveVideo(stored: StoredVideo): Promise<void>;
  /** Null when the real numbers are not connected. */
  loadPlanData(): Promise<PlanData | null>;
}

const clone = <T,>(x: T): T => structuredClone(x);
const USED: VideoStatus[] = ['scheduled', 'rendering', 'ready', 'posting', 'posted', 'measured'];

const firstLine = (s: string) => s.split('\n').map((l) => l.trim()).find(Boolean) ?? '';

/** Real Instagram rows as Reel records. The hook comes from the plan row that used the reel; '' when no row did. */
export function reelsFromPlan(plan: PlanData): Reel[] {
  const { byReel } = matchAssignments(plan.assignments, plan.reels);
  return plan.reels.map((r) => {
    const row = (byReel.get(r.id) ?? []).find((a) => a.hook.trim());
    const ret = retention3s(r);
    return {
      igMediaId: r.id,
      permalink: r.permalink,
      caption: r.caption,
      publishedAt: r.publishedAt,
      views: r.views,
      reach: r.reach,
      avgWatchTimeS: r.avgWatchTimeS ?? undefined,
      skipRate: r.skipRate ?? undefined,
      retention3s: ret === null ? undefined : Math.round(ret * 10) / 10,
      shares: r.shares,
      saved: r.saved,
      durationS: r.durationS ?? undefined,
      hookText: row ? firstLine(row.hook) : '',
      metricsUpdatedAt: r.metricsUpdatedAt || undefined,
    };
  });
}

/** One Week per UK Monday that has reels, newest first, last 8 only (older weeks are not recap material). */
export function weeksFromReels(reels: Reel[]): Week[] {
  const byWeek = new Map<string, Reel[]>();
  for (const r of reels) {
    const wk = weekStartOf(new Date(r.publishedAt));
    byWeek.set(wk, [...(byWeek.get(wk) ?? []), r]);
  }
  return [...byWeek.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 8)
    .map(([weekStart, rs]) => {
      const best = [...rs].sort((a, b) => b.views - a.views)[0]!;
      const rets = rs.map((r) => r.retention3s).filter((x): x is number => x !== undefined);
      return {
        weekStart,
        posts: rs.length,
        totalViews: rs.reduce((n, r) => n + r.views, 0),
        medianRetention3s: rets.length ? median(rets) : 0,
        bestHook: best.hookText || firstLine(best.caption),
      };
    });
}

/** Tomorrow at 18:00 on a London clock, the default post time the schedule step shows as the suggestion. */
const tomorrowSlot = (now: Date): string => ukWallToIso(`${isoToUkWall(new Date(now.getTime() + 86_400_000).toISOString()).slice(0, 10)}T18:00`);

/**
 * The real data source: no demo videos. Videos survive a refresh because every change is saved to the engine's
 * store before it is accepted. The real numbers behind Recap and Calendar are read once, on first use.
 */
export class LiveDataSource implements DataSource {
  private planPromise: Promise<PlanData | null> | undefined;
  private counter = 0;

  private constructor(
    private readonly backend: LiveBackend,
    private readonly videos: Map<string, Video>,
    private hooks: HookSuggestion[],
    private readonly now: () => Date,
  ) {}

  static async create(backend: LiveBackend, now: () => Date = () => new Date()): Promise<LiveDataSource> {
    const stored = await backend.loadVideos();
    return new LiveDataSource(backend, new Map(stored.map((s) => [s.video.videoId, s.video])), stored.flatMap((s) => s.hooks), now);
  }

  private plan(): Promise<PlanData | null> {
    this.planPromise ??= this.backend.loadPlanData().catch(() => null);
    return this.planPromise;
  }

  refreshNumbers(): void {
    this.planPromise = undefined;
  }

  private hooksFor = (id: string) => this.hooks.filter((h) => h.videoId === id);

  async listVideos() {
    return clone([...this.videos.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }
  async getVideo(id: string) {
    return clone(this.videos.get(id));
  }

  async createVideo(input: { episode: string; styleId: StyleId; by: UserId; src?: string; durationS?: number; engineId?: string }) {
    const videoId = `v-${this.now().getTime().toString(36)}-${++this.counter}`;
    const v: Video = {
      videoId,
      createdAt: this.now().toISOString(),
      createdBy: input.by,
      episode: input.episode || 'Untitled match',
      styleId: input.styleId,
      status: input.engineId ? 'analyzing' : 'hook_pending',
      engineId: input.engineId,
      hookText: '',
      hookSource: 'manual',
      caption: '',
      postAtUk: tomorrowSlot(this.now()),
      trialStrategy: 'SS_PERFORMANCE',
      src: input.src,
      durationS: input.durationS,
      // A new upload starts with an empty edit; the AI (or the editor) fills it in.
      edl: {
        trimIn: 0,
        trimOut: input.durationS ?? 60,
        cuts: [],
        hook: { text: '', colorIndex: 0 },
        players: parsePlayers(input.episode),
        questions: [],
        captions: [],
        scoreEvents: [],
        sfx: [],
      },
    };
    await this.backend.saveVideo({ video: v, hooks: [] });
    this.videos.set(videoId, v);
    return clone(v);
  }

  async completeAnalysis(id: string, analysis: Analysis, transcript?: { start: number; end: number; text: string }[]) {
    const posted = await this.postedHooks();
    const screened = screenHooks(analysis.hooks, posted);
    const hooks: HookSuggestion[] = screened.map((h, i) => ({ videoId: id, rank: i + 1, text: h.text, reason: h.reason, evidenceReelIds: [], problem: h.problem }));
    return this.commit(
      id,
      (v) => ({
        ...finishAnalysis(v),
        edl: analysisToEdl(analysis, ''),
        contextSummary: analysis.contextSummary,
        corrections: analysis.corrections,
        transcript,
        durationS: v.durationS ?? analysis.trimOut,
      }),
      hooks,
    );
  }

  async createTrialVideo(input: TrialInput & { by: UserId }) {
    const videoId = `t-${this.now().getTime().toString(36)}-${++this.counter}`;
    const v = trialVideo(videoId, this.now().toISOString(), input);
    const hooks = trialHooks(videoId, input.hooks);
    await this.backend.saveVideo({ video: v, hooks });
    this.videos.set(videoId, v);
    this.hooks = [...this.hooks, ...hooks];
    return clone(v);
  }

  retargetTrial(id: string, input: TrialInput) {
    return this.commit(id, (v) => retarget(v, input), trialHooks(id, input.hooks));
  }

  continueByHand(id: string) {
    return this.commit(id, (v) => finishAnalysis(v));
  }

  async getHookSuggestions(videoId: string) {
    return clone(this.hooksFor(videoId));
  }

  async postedHooks() {
    const plan = await this.plan();
    const fromPlan = plan ? [...usedHooks(plan.assignments), ...reelsFromPlan(plan).map((r) => r.hookText)] : [];
    const fromVideos = [...this.videos.values()].filter((v) => USED.includes(v.status) && v.hookText).map((v) => v.hookText);
    return [...new Set([...fromPlan, ...fromVideos].filter(Boolean))];
  }

  updateVideo(id: string, patch: VideoPatch) {
    return this.commit(id, (v) => ({ ...v, ...clone(patch) }));
  }

  approve(id: string, by: UserId, expected: VideoStatus) {
    return this.commit(id, (v) => advance(v, by, expected));
  }

  revise(id: string, stage: 'hook') {
    return this.commit(id, (v) => revise(v, stage));
  }

  async listReels(): Promise<Reel[]> {
    const plan = await this.plan();
    return plan ? reelsFromPlan(plan) : [];
  }

  async listWeeks(): Promise<Week[]> {
    return weeksFromReels(await this.listReels());
  }

  /**
   * The check and the change happen synchronously, so a second click already sees the new status (no double
   * approval). The save follows; if it fails the change is undone and the error reaches the screen.
   */
  private async commit(id: string, fn: (v: Video) => Video, hooks?: HookSuggestion[]): Promise<Video> {
    const prev = this.videos.get(id);
    if (!prev) throw new Error(`No video ${id}`);
    const next = fn(prev);
    const prevHooks = this.hooks;
    this.videos.set(id, next);
    if (hooks) this.hooks = [...this.hooks.filter((h) => h.videoId !== id), ...hooks];
    try {
      await this.backend.saveVideo({ video: next, hooks: this.hooksFor(id) });
    } catch (e) {
      this.videos.set(id, prev);
      this.hooks = prevHooks;
      throw e;
    }
    return clone(next);
  }
}
