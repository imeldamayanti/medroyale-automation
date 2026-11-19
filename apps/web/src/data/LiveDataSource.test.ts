import { fixtureAnalysis, type HookSuggestion, type Video } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import type { PlanData } from '../features/plan/types';
import { LiveDataSource, reelsFromPlan, weeksFromReels, type LiveBackend, type StoredVideo } from './LiveDataSource';

const video = (id: string, createdAt: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt, createdBy: 'imelda', episode: 'SHO vs Registrar', styleId: 'blue', status: 'hook_pending',
  hookText: '', hookSource: 'manual', caption: '', postAtUk: '2026-11-17T18:00:00.000Z', trialStrategy: 'SS_PERFORMANCE', ...over,
});

/** A backend that keeps everything in memory, so a "refresh" is just creating a new LiveDataSource on it. */
function memory(initial: StoredVideo[] = [], plan: PlanData | null = null) {
  const saved = new Map<string, StoredVideo>(initial.map((s) => [s.video.videoId, s]));
  const calls = { plan: 0, saves: 0 };
  const state = { failSaves: false };
  const backend: LiveBackend = {
    loadVideos: async () => [...saved.values()],
    saveVideo: async (s) => {
      if (state.failSaves) throw new Error('disk full');
      calls.saves++;
      saved.set(s.video.videoId, structuredClone(s));
    },
    loadPlanData: async () => {
      calls.plan++;
      return plan;
    },
  };
  return { backend, saved, calls, state };
}

const NOW = () => new Date('2026-11-16T09:00:00Z');

describe('LiveDataSource videos', () => {
  it('starts with no demo videos: the board shows only real ones', async () => {
    const ds = await LiveDataSource.create(memory().backend, NOW);
    expect(await ds.listVideos()).toEqual([]);
  });

  it('keeps the videos across a refresh, newest first, with their hook suggestions', async () => {
    const hook: HookSuggestion = { videoId: 'new-1', rank: 1, text: 'F2 vs Registrar. No mercy.', reason: 'r', evidenceReelIds: [] };
    const m = memory([
      { video: video('old-1', '2026-11-10T03:00:00.000Z'), hooks: [] },
      { video: video('new-1', '2026-11-16T03:00:00.000Z'), hooks: [hook] },
    ]);
    const ds = await LiveDataSource.create(m.backend, NOW);
    expect((await ds.listVideos()).map((v) => v.videoId)).toEqual(['new-1', 'old-1']);
    expect(await ds.getHookSuggestions('new-1')).toEqual([hook]);
  });

  it('saves a new upload straight away, with its engine id and a playable address', async () => {
    const m = memory();
    const ds = await LiveDataSource.create(m.backend, NOW);
    const v = await ds.createVideo({ episode: 'Round of 16 · Dr A vs Dr B', styleId: 'blue', by: 'aamir', src: '/media/abc-123', durationS: 60, engineId: 'abc-123' });
    expect(v).toMatchObject({ status: 'analyzing', engineId: 'abc-123', src: '/media/abc-123', createdBy: 'aamir', hookSource: 'manual', hookText: '' });
    expect(v.edl?.players).toEqual({ left: 'Dr A', right: 'Dr B' });
    expect(m.saved.get(v.videoId)!.video.engineId).toBe('abc-123');
    const afterRefresh = await LiveDataSource.create(m.backend, NOW);
    expect((await afterRefresh.getVideo(v.videoId))?.episode).toBe('Round of 16 · Dr A vs Dr B');
  });

  it('suggests tomorrow at 18:00 UK as the post time until someone changes it', async () => {
    const ds = await LiveDataSource.create(memory().backend, NOW);
    const v = await ds.createVideo({ episode: 'x', styleId: 'blue', by: 'imelda' });
    expect(v.postAtUk).toBe('2026-11-17T18:00:00.000Z');
  });

  it('saves every change: an edit, an approval, a revision', async () => {
    const m = memory([{ video: video('v-1', '2026-11-16T03:00:00.000Z'), hooks: [] }]);
    const ds = await LiveDataSource.create(m.backend, NOW);
    await ds.updateVideo('v-1', { hookText: 'F2 vs Registrar. No mercy.', hookSource: 'manual' });
    expect(m.saved.get('v-1')!.video.hookText).toBe('F2 vs Registrar. No mercy.');
    await ds.approve('v-1', 'aamir', 'hook_pending');
    expect(m.saved.get('v-1')!.video.status).toBe('first_frame_pending');
    await ds.revise('v-1', 'hook');
    expect(m.saved.get('v-1')!.video.status).toBe('hook_pending');
  });

  it('refuses an approval from the wrong status and saves nothing', async () => {
    const m = memory([{ video: video('v-1', '2026-11-16T03:00:00.000Z'), hooks: [] }]);
    const ds = await LiveDataSource.create(m.backend, NOW);
    await expect(ds.approve('v-1', 'aamir', 'editing')).rejects.toThrow(/Stale approval/);
    expect(m.calls.saves).toBe(0);
  });

  it('lets a double click approve only once', async () => {
    const m = memory([{ video: video('v-1', '2026-11-16T03:00:00.000Z'), hooks: [] }]);
    const ds = await LiveDataSource.create(m.backend, NOW);
    const results = await Promise.allSettled([ds.approve('v-1', 'aamir', 'hook_pending'), ds.approve('v-1', 'aamir', 'hook_pending')]);
    expect(results.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    expect((await ds.getVideo('v-1'))?.status).toBe('first_frame_pending');
  });

  it('stores the AI result and its hook suggestions with the video', async () => {
    const m = memory([{ video: video('v-1', '2026-11-16T03:00:00.000Z', { status: 'analyzing', engineId: 'e-1' }), hooks: [] }]);
    const ds = await LiveDataSource.create(m.backend, NOW);
    const done = await ds.completeAnalysis('v-1', fixtureAnalysis);
    expect(done.status).toBe('hook_pending');
    expect((await ds.getHookSuggestions('v-1')).length).toBeGreaterThan(0);
    expect(m.saved.get('v-1')!.hooks.length).toBeGreaterThan(0);
    expect(m.saved.get('v-1')!.video.contextSummary).toBe(fixtureAnalysis.contextSummary);
  });

  it('undoes a change and shows the error when saving fails, so nothing is lost silently', async () => {
    const m = memory([{ video: video('v-1', '2026-11-16T03:00:00.000Z'), hooks: [] }]);
    const ds = await LiveDataSource.create(m.backend, NOW);
    m.state.failSaves = true;
    await expect(ds.updateVideo('v-1', { caption: 'new caption' })).rejects.toThrow('disk full');
    expect((await ds.getVideo('v-1'))?.caption).toBe('');
    await expect(ds.approve('v-1', 'aamir', 'hook_pending')).rejects.toThrow('disk full');
    expect((await ds.getVideo('v-1'))?.status).toBe('hook_pending');
  });
});

const plan: PlanData = {
  syncedAt: '2026-11-09T06:02:00.000+00:00',
  reels: [
    { id: '111', code: 'AAAAAAAAAAA', name: 'n', caption: 'Round of 16: Match 8\nThe first round', permalink: 'https://www.instagram.com/reel/AAAAAAAAAAA/', publishedAt: '2026-11-03T18:00:00.000+00:00', metricsUpdatedAt: '2026-11-09T06:02:00.000+00:00', views: 8500, reach: 5000, avgWatchTimeS: 20, skipRate: 36.9, shares: 31, saved: 40, durationS: 60 },
    { id: '222', code: 'BBBBBBBBBBB', name: 'n', caption: 'LED vs Registrar', permalink: 'https://www.instagram.com/reel/BBBBBBBBBBB/', publishedAt: '2026-11-05T18:00:00.000+00:00', metricsUpdatedAt: '2026-11-09T06:02:00.000+00:00', views: 6600, reach: 4000, avgWatchTimeS: 24, skipRate: 40, shares: 22, saved: 35, durationS: 57 },
    { id: '333', code: 'CCCCCCCCCCC', name: 'n', caption: 'Quarter-finals', permalink: 'https://www.instagram.com/reel/CCCCCCCCCCC/', publishedAt: '2026-10-28T18:00:00.000+00:00', metricsUpdatedAt: '2026-11-09T06:02:00.000+00:00', views: 1200, reach: 900, avgWatchTimeS: null, skipRate: null, shares: 3, saved: 5, durationS: 30 },
  ],
  assignments: [
    { id: 'a1', title: 'Row', phase: 'Upload IG', type: 'Full', rank: 1, weekStart: '2026-11-02', post: '2026-11-03T18:00:00.000+00:00', hook: 'F2 vs Registrar. Nobody saw this coming.', hookChoices: '', whyPicked: '', postedUrl: 'https://www.instagram.com/reel/AAAAAAAAAAA/', note: '', sourceCodes: ['AAAAAAAAAAA'] },
  ],
};

describe('reels and weeks from the real numbers', () => {
  it('turns Instagram rows into Reel records, taking the hook from the plan row that used it', () => {
    const reels = reelsFromPlan(plan);
    expect(reels).toHaveLength(3);
    const a = reels.find((r) => r.igMediaId === '111')!;
    expect(a).toMatchObject({ views: 8500, retention3s: 63.1, shares: 31, saved: 40, hookText: 'F2 vs Registrar. Nobody saw this coming.', permalink: 'https://www.instagram.com/reel/AAAAAAAAAAA/' });
    const b = reels.find((r) => r.igMediaId === '222')!;
    expect(b.hookText).toBe('');
    expect(b.retention3s).toBe(60);
    expect(reels.find((r) => r.igMediaId === '333')!.retention3s).toBeUndefined();
  });

  it('builds a Week record for each Monday that has reels, newest first', () => {
    const weeks = weeksFromReels(reelsFromPlan(plan));
    expect(weeks.map((w) => w.weekStart)).toEqual(['2026-11-02', '2026-10-26']);
    expect(weeks[0]).toMatchObject({ posts: 2, totalViews: 15100, medianRetention3s: 61.55, bestHook: 'F2 vs Registrar. Nobody saw this coming.' });
    expect(weeks[1]).toMatchObject({ posts: 1, totalViews: 1200, medianRetention3s: 0, bestHook: 'Quarter-finals' });
  });

  it('is empty, not made up, when Notion is not connected', async () => {
    const ds = await LiveDataSource.create(memory().backend, NOW);
    expect(await ds.listReels()).toEqual([]);
    expect(await ds.listWeeks()).toEqual([]);
  });

  it('reads the numbers once, on first use, not at start-up', async () => {
    const m = memory([], plan);
    const ds = await LiveDataSource.create(m.backend, NOW);
    expect(m.calls.plan).toBe(0);
    await ds.listReels();
    await ds.listWeeks();
    await ds.postedHooks();
    expect(m.calls.plan).toBe(1);
  });

  it('counts every hook already used: plan rows, reels and videos that are scheduled or posted', async () => {
    const m = memory([{ video: video('v-1', '2026-11-16T03:00:00.000Z', { status: 'scheduled', hookText: 'The final. Nobody blinks.' }), hooks: [] }, { video: video('v-2', '2026-11-16T04:00:00.000Z', { status: 'hook_pending', hookText: 'Draft only.' }), hooks: [] }], plan);
    const hooks = await (await LiveDataSource.create(m.backend, NOW)).postedHooks();
    expect(hooks).toContain('F2 vs Registrar. Nobody saw this coming.');
    expect(hooks).toContain('The final. Nobody blinks.');
    expect(hooks).not.toContain('Draft only.');
  });
});

describe('LiveDataSource trial reels (from the Weekly plan)', () => {
  const input = {
    trial: { weekStart: '2026-11-16', rank: 1, reelId: 'ig1', reelCode: 'ABC', tier: 'Top' as const, why: 'Top.' },
    episode: 'Round of 16: Match 8',
    postAtUk: '2026-11-17T18:00:00.000Z',
    hooks: [{ text: 'Round of 16. No second chances.', reason: 'draft' }, { text: 'F3 vs F3. One goes home.', reason: 'draft' }],
    poster: '/api/thumb/ig1?code=ABC',
  };

  it('saves a trial with the first draft as its hook and the drafts as suggestions, and keeps it after a refresh', async () => {
    const mem = memory();
    const ds = await LiveDataSource.create(mem.backend, NOW);
    const v = await ds.createTrialVideo({ ...input, by: 'imelda' });
    expect(v).toMatchObject({ status: 'hook_pending', hookText: 'Round of 16. No second chances.', trial: { reelCode: 'ABC' } });
    const again = await LiveDataSource.create(mem.backend, NOW);
    expect((await again.getVideo(v.videoId))?.trial?.rank).toBe(1);
    expect((await again.getHookSuggestions(v.videoId)).map((h) => h.text)).toEqual(input.hooks.map((h) => h.text));
  });

  it('approving the hook goes straight to the schedule step', async () => {
    const ds = await LiveDataSource.create(memory().backend, NOW);
    const v = await ds.createTrialVideo({ ...input, by: 'imelda' });
    expect((await ds.approve(v.videoId, 'imelda', 'hook_pending')).status).toBe('schedule_pending');
  });

  it('swaps the reel while the hook waits, and refuses once the hook is approved', async () => {
    const ds = await LiveDataSource.create(memory().backend, NOW);
    const v = await ds.createTrialVideo({ ...input, by: 'imelda' });
    const other = { ...input, trial: { ...input.trial, reelId: 'ig2', reelCode: 'XYZ' }, hooks: [{ text: 'Quarter-final. No mercy.', reason: 'draft' }] };
    const swapped = await ds.retargetTrial(v.videoId, other);
    expect(swapped).toMatchObject({ hookText: 'Quarter-final. No mercy.', trial: { reelCode: 'XYZ' } });
    expect((await ds.getHookSuggestions(v.videoId)).map((h) => h.text)).toEqual(['Quarter-final. No mercy.']);
    await ds.approve(v.videoId, 'imelda', 'hook_pending');
    await expect(ds.retargetTrial(v.videoId, input)).rejects.toThrow(/approved/);
  });
});
