import type { Video } from '@mr/contracts';
import { describe, expect, it, vi } from 'vitest';
import { createIgPublisher, decide, type PublishMode } from './igPublish';
import type { StoredVideo, VideoStore } from './store';

const TOKEN = 'IGAA-secret-token';
const NOW = new Date('2026-11-19T18:05:00.000Z');

const video = (over: Partial<Video> = {}): Video => ({
  videoId: 't-1', createdAt: '2026-11-17T10:00:00.000Z', createdBy: 'imelda', episode: 'Round of 16', styleId: 'blue',
  status: 'ready', hookText: 'Nothing to lose.', hookSource: 'manual', caption: 'Round of 16 starts now.',
  postAtUk: '2026-11-19T18:00:00.000Z', trialStrategy: 'MANUAL', finalDriveId: 'drive-1', scheduleApprovedBy: 'imelda', autoPost: true, ...over,
});

function memoryStore(...videos: Video[]): VideoStore & { all: () => Video[] } {
  const rows = new Map<string, StoredVideo>(videos.map((v) => [v.videoId, { video: v, hooks: [] }]));
  return {
    list: async () => [...rows.values()],
    get: async (id) => rows.get(id) ?? null,
    put: async (s) => (rows.set(s.video.videoId, s), s),
    all: () => [...rows.values()].map((r) => r.video),
  };
}

type Call = { method: string; url: string; body: string; headers: Record<string, string> };
function fakeGraph(over: { containerStatus?: string; createFails?: boolean; publishFails?: boolean; onCall?: (c: Call) => void } = {}) {
  const calls: Call[] = [];
  const fetchFn = vi.fn(async (input: string | URL, init: RequestInit = {}) => {
    const url = String(input);
    const body = typeof init.body === 'string' ? init.body : init.body ? '<bytes>' : '';
    const call: Call = { method: init.method ?? 'GET', url, body, headers: (init.headers ?? {}) as Record<string, string> };
    calls.push(call);
    over.onCall?.(call);
    const ok = (x: unknown) => new Response(JSON.stringify(x), { status: 200 });
    const fail = (m: string) => new Response(JSON.stringify({ error: { message: `${m} (token ${TOKEN})` } }), { status: 400 });
    if (url.includes('/me?')) return ok({ user_id: 'ig-user' });
    if (url.endsWith('/ig-user/media') && call.method === 'POST') return over.createFails ? fail('create failed') : ok({ id: 'container-1', uri: 'https://rupload.example/container-1' });
    if (url.startsWith('https://rupload.example/')) return ok({ success: true });
    if (url.includes('/container-1?')) return ok({ status_code: over.containerStatus ?? 'FINISHED' });
    if (url.endsWith('/ig-user/media_publish')) return over.publishFails ? fail('publish failed') : ok({ id: 'media-9' });
    if (url.includes('/media-9?')) return ok({ permalink: 'https://www.instagram.com/reel/NEWCODE/' });
    return new Response('{}', { status: 404 });
  });
  return { fetchFn, calls };
}

const make = (store: VideoStore, graph: ReturnType<typeof fakeGraph>, mode: PublishMode = 'live', extra: Record<string, unknown> = {}) =>
  createIgPublisher({
    token: TOKEN, store, mode, fetchFn: graph.fetchFn as unknown as typeof fetch, now: () => NOW, pollMs: 0, pollTries: 3, log: () => {},
    findFile: async () => ({ path: '/x/reel.mp4', size: 8 }), readBytes: async () => new Uint8Array(8), ...extra,
  });

describe('decide', () => {
  const H3 = 3 * 3600_000;
  it('posts an approved ready video whose time has come', () => expect(decide(video(), NOW, H3)).toBe('post'));
  it('waits for a video whose time is in the future', () => expect(decide(video({ postAtUk: '2026-11-19T19:00:00.000Z' }), NOW, H3)).toBe('waiting'));
  it('does not post a video that is hours late: it would land at the wrong time', () => expect(decide(video({ postAtUk: '2026-11-17T18:00:00.000Z' }), NOW, H3)).toBe('late'));
  it('never posts a video nobody approved', () => expect(decide(video({ scheduleApprovedBy: undefined }), NOW, H3)).toBe('not-approved'));
  it('never posts a video that "Upload otomatis" was not pressed for', () => {
    expect(decide(video({ autoPost: undefined }), NOW, H3)).toBe('not-armed');
    expect(decide(video({ autoPost: false }), NOW, H3)).toBe('not-armed');
  });
  it('ignores anything that is not ready, or is already on Instagram', () => {
    expect(decide(video({ status: 'scheduled' }), NOW, H3)).toBe('skip');
    expect(decide(video({ status: 'posted' }), NOW, H3)).toBe('skip');
    expect(decide(video({ igMediaId: '123' }), NOW, H3)).toBe('skip');
  });
});

describe('createIgPublisher', () => {
  it('does nothing when it is off', async () => {
    const graph = fakeGraph();
    expect(await make(memoryStore(video()), graph, 'off').tick()).toEqual([]);
    expect(graph.fetchFn).not.toHaveBeenCalled();
  });

  it('dry-run says what it would post and touches neither Instagram nor the video', async () => {
    const store = memoryStore(video());
    const graph = fakeGraph();
    const out = await make(store, graph, 'dry-run').tick();
    expect(out).toMatchObject([{ videoId: 't-1', action: 'would-post' }]);
    expect(graph.fetchFn).not.toHaveBeenCalled();
    expect(store.all()[0]).toMatchObject({ status: 'ready' });
  });

  it('posts for real: container with trial_params, upload, publish, then the video is posted with its link', async () => {
    const store = memoryStore(video({ trialStrategy: 'SS_PERFORMANCE' }));
    const graph = fakeGraph();
    const out = await make(store, graph).tick();
    expect(out).toMatchObject([{ videoId: 't-1', action: 'posted' }]);
    expect(store.all()[0]).toMatchObject({ status: 'posted', igMediaId: 'media-9', permalink: 'https://www.instagram.com/reel/NEWCODE/' });
    expect(store.all()[0]!.error).toBeUndefined();
    const create = graph.calls.find((c) => c.url.endsWith('/ig-user/media'))!;
    const form = new URLSearchParams(create.body);
    expect(form.get('media_type')).toBe('REELS');
    expect(form.get('upload_type')).toBe('resumable');
    expect(form.get('caption')).toBe('Round of 16 starts now.');
    expect(JSON.parse(form.get('trial_params')!)).toEqual({ graduation_strategy: 'SS_PERFORMANCE' });
    const up = graph.calls.find((c) => c.url.startsWith('https://rupload.example/'))!;
    expect(up.headers).toMatchObject({ Authorization: `OAuth ${TOKEN}`, offset: '0', file_size: '8' });
    expect(graph.calls.some((c) => c.url.endsWith('/ig-user/media_publish'))).toBe(true);
  });

  describe('with a host for the video (video_url)', () => {
    const fakeHost = (over: { uploadFails?: boolean; removeFails?: boolean } = {}) => {
      const removed: string[] = [];
      const uploaded: string[] = [];
      const host = {
        upload: vi.fn(async (_file: { path: string; size: number }, name: string) => {
          if (over.uploadFails) throw new Error('blob store is down');
          uploaded.push(name);
          return { url: 'https://store.public.blob.example/reels/t-1-abc.mp4', remove: async () => { if (over.removeFails) throw new Error('delete failed'); removed.push('https://store.public.blob.example/reels/t-1-abc.mp4'); } };
        }),
      };
      return { host, removed, uploaded };
    };

    it('gives Instagram a video_url instead of the resumable upload, publishes, and takes the link down', async () => {
      const store = memoryStore(video({ trialStrategy: 'SS_PERFORMANCE' }));
      const graph = fakeGraph();
      const { host, removed, uploaded } = fakeHost();
      const out = await make(store, graph, 'live', { host }).tick();
      expect(out).toMatchObject([{ videoId: 't-1', action: 'posted' }]);
      expect(uploaded).toEqual(['t-1']);
      const form = new URLSearchParams(graph.calls.find((c) => c.url.endsWith('/ig-user/media'))!.body);
      expect(form.get('video_url')).toBe('https://store.public.blob.example/reels/t-1-abc.mp4');
      expect(form.get('upload_type')).toBeNull();
      expect(form.get('media_type')).toBe('REELS');
      expect(JSON.parse(form.get('trial_params')!)).toEqual({ graduation_strategy: 'SS_PERFORMANCE' });
      expect(graph.calls.some((c) => c.url.startsWith('https://rupload.example/'))).toBe(false);
      expect(store.all()[0]).toMatchObject({ status: 'posted', igMediaId: 'media-9' });
      expect(removed).toEqual(['https://store.public.blob.example/reels/t-1-abc.mp4']);
    });

    it('takes the link down when Instagram cannot process the video, and puts the video back to ready', async () => {
      const store = memoryStore(video());
      const { host, removed } = fakeHost();
      const out = await make(store, fakeGraph({ containerStatus: 'ERROR' }), 'live', { host }).tick();
      expect(out).toMatchObject([{ action: 'failed' }]);
      expect(store.all()[0]).toMatchObject({ status: 'ready' });
      expect(removed).toHaveLength(1);
    });

    it('does not post when the link cannot be made, and a link that cannot be removed does not undo a post', async () => {
      const store = memoryStore(video());
      const graph = fakeGraph();
      const down = await make(store, graph, 'live', { host: fakeHost({ uploadFails: true }).host }).tick();
      expect(down).toMatchObject([{ action: 'failed', detail: 'blob store is down' }]);
      expect(store.all()[0]).toMatchObject({ status: 'ready', error: 'blob store is down' });
      expect(graph.calls.some((c) => c.url.endsWith('/ig-user/media'))).toBe(false);

      const ok = await make(memoryStore(video()), fakeGraph(), 'live', { host: fakeHost({ removeFails: true }).host }).tick();
      expect(ok).toMatchObject([{ action: 'posted' }]);
    });
  });

  it('marks the video as posting while it is on its way, so a second pass cannot post it twice', async () => {
    const store = memoryStore(video());
    const seen: string[] = [];
    const graph = fakeGraph({ onCall: (c) => c.url.endsWith('/media_publish') && seen.push(store.all()[0]!.status) });
    await make(store, graph).tick();
    expect(seen).toEqual(['posting']);
  });

  it('leaves a video that is not due, late, unapproved or without a file alone', async () => {
    const store = memoryStore(
      video({ videoId: 'future', postAtUk: '2026-11-19T20:00:00.000Z' }),
      video({ videoId: 'late', postAtUk: '2026-11-17T18:00:00.000Z' }),
      video({ videoId: 'noapp', scheduleApprovedBy: undefined }),
    );
    const graph = fakeGraph();
    const out = await make(store, graph).tick();
    expect(Object.fromEntries(out.map((d) => [d.videoId, d.action]))).toEqual({ future: 'waiting', late: 'late', noapp: 'not-approved' });
    expect(graph.fetchFn).not.toHaveBeenCalled();
    const none = await make(memoryStore(video()), graph, 'live', { findFile: async () => null }).tick();
    expect(none).toMatchObject([{ action: 'no-file' }]);
  });

  it('a failure before publishing puts the video back to ready with the reason, and never shows the token', async () => {
    const store = memoryStore(video());
    const graph = fakeGraph({ createFails: true });
    const out = await make(store, graph).tick();
    expect(out[0]).toMatchObject({ action: 'failed' });
    expect(store.all()[0]).toMatchObject({ status: 'ready' });
    expect(store.all()[0]!.error).toMatch(/create failed/);
    expect(JSON.stringify([out, store.all()])).not.toContain(TOKEN);
  });

  it('an Instagram processing error puts it back to ready too', async () => {
    const store = memoryStore(video());
    const out = await make(store, fakeGraph({ containerStatus: 'ERROR' })).tick();
    expect(out[0]).toMatchObject({ action: 'failed' });
    expect(store.all()[0]).toMatchObject({ status: 'ready' });
  });

  it('a failure at publish is unclear (it may have gone up): the video is failed and must be checked by hand', async () => {
    const store = memoryStore(video());
    const out = await make(store, fakeGraph({ publishFails: true })).tick();
    expect(out[0]).toMatchObject({ action: 'failed' });
    expect(store.all()[0]).toMatchObject({ status: 'failed' });
    expect(store.all()[0]!.error).toMatch(/check Instagram/i);
  });

  it('two passes at once post the video once', async () => {
    const store = memoryStore(video());
    const graph = fakeGraph();
    const p = make(store, graph);
    await Promise.all([p.tick(), p.tick()]);
    expect(graph.calls.filter((c) => c.url.endsWith('/media_publish'))).toHaveLength(1);
  });
});
