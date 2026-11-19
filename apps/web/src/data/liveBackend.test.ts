import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PlanData } from '../features/plan/types';
import { httpLiveBackend } from './liveBackend';
import type { StoredVideo } from './LiveDataSource';

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;
afterEach(() => vi.unstubAllGlobals());

const stored: StoredVideo = {
  video: { videoId: 'v-1', createdAt: '2026-11-16T03:00:00.000Z', createdBy: 'imelda', episode: 'x', styleId: 'blue', status: 'hook_pending', hookText: '', hookSource: 'manual', caption: '', postAtUk: '2026-11-17T18:00:00.000Z', trialStrategy: 'SS_PERFORMANCE' },
  hooks: [],
};

describe('httpLiveBackend videos', () => {
  it('loads the videos from the engine store', async () => {
    const f = vi.fn(async () => reply(200, [stored]));
    vi.stubGlobal('fetch', f);
    expect(await httpLiveBackend.loadVideos()).toEqual([stored]);
    expect((f.mock.calls[0] as unknown as [string])[0]).toBe('/api/store/videos');
  });

  it('says it could not load when the engine answers with an error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(500, { error: 'disk unreadable' })));
    await expect(httpLiveBackend.loadVideos()).rejects.toThrow('Could not load your videos: disk unreadable');
  });

  it('saves one video with PUT to its own address', async () => {
    const f = vi.fn(async () => reply(200, stored));
    vi.stubGlobal('fetch', f);
    await httpLiveBackend.saveVideo(stored);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/store/videos/v-1');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toEqual(stored);
  });

  it("surfaces the engine's reason when a save is refused", async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(400, { error: 'Not a valid video record' })));
    await expect(httpLiveBackend.saveVideo(stored)).rejects.toThrow('Could not save the video: Not a valid video record');
  });
});

describe('httpLiveBackend real numbers', () => {
  const plan: PlanData = { reels: [], assignments: [], syncedAt: '2026-11-09T06:02:00.000+00:00' };

  it('returns the numbers when Notion is connected', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('/status') ? reply(200, { configured: true }) : reply(200, plan))));
    expect(await httpLiveBackend.loadPlanData()).toEqual(plan);
  });

  it('returns null without a second request when Notion is not connected', async () => {
    const f = vi.fn(async () => reply(200, { configured: false }));
    vi.stubGlobal('fetch', f);
    expect(await httpLiveBackend.loadPlanData()).toBeNull();
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('returns null when Notion fails or the engine is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('/status') ? reply(200, { configured: true }) : reply(500, { error: 'Notion 401' }))));
    expect(await httpLiveBackend.loadPlanData()).toBeNull();
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    expect(await httpLiveBackend.loadPlanData()).toBeNull();
  });
});
