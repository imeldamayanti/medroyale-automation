import type { Video } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { createDrivePostStore, pullPosted } from './drivePostStore';
import type { StoredVideo, VideoStore } from './store';

const video = (id: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt: '2026-11-17T10:00:00.000Z', createdBy: 'imelda', episode: id, styleId: 'blue', status: 'ready',
  hookText: 'Hook.', hookSource: 'manual', caption: 'Caption', postAtUk: '2026-11-19T18:00:00.000Z', trialStrategy: 'MANUAL',
  finalDriveId: 'final-1', scheduleApprovedBy: 'imelda', autoPost: true, ...over,
});

/** A Drive in memory: folders of named JSON files. */
function fakeDrive() {
  const folders = new Map<string, Map<string, { id: string; data: unknown }>>();
  let n = 0;
  const folder = (id: string) => folders.get(id) ?? folders.set(id, new Map()).get(id)!;
  return {
    folders,
    api: {
      async list(parent: string) { return [...folder(parent)].map(([name, f]) => ({ id: f.id, name })); },
      async find(parent: string, name: string) { const f = folder(parent).get(name); return f ? { id: f.id, name } : null; },
      async getJson(id: string) { for (const f of folders.values()) for (const x of f.values()) if (x.id === id) return x.data; throw new Error('Google 404'); },
      async putJson(parent: string, name: string, data: unknown, fileId?: string) {
        const f = folder(parent);
        const id = fileId ?? `f${++n}`;
        f.set(name, { id, data });
        return id;
      },
    },
  };
}

const record = (v: Video): StoredVideo => ({ video: v, hooks: [] });

describe('createDrivePostStore', () => {
  it('reads the videos the Mac saved on Drive', async () => {
    const d = fakeDrive();
    await d.api.putJson('data', 'a.json', record(video('a')));
    const store = createDrivePostStore({ api: d.api, dataFolderId: 'data', postedFolderId: 'posted' });
    expect((await store.list()).map((s) => s.video.videoId)).toEqual(['a']);
    expect((await store.get('a'))?.video.hookText).toBe('Hook.');
    expect(await store.get('nope')).toBeNull();
  });

  it('writes only the posting result, into _posted, and never touches the Mac\'s record', async () => {
    const d = fakeDrive();
    await d.api.putJson('data', 'a.json', record(video('a')));
    const store = createDrivePostStore({ api: d.api, dataFolderId: 'data', postedFolderId: 'posted', now: () => new Date('2026-11-19T18:01:00.000Z') });
    await store.put({ ...(await store.get('a'))!, video: { ...video('a'), status: 'posted', igMediaId: 'M1', permalink: 'https://www.instagram.com/reel/X/' } });
    expect(d.folders.get('posted')!.get('a.json')!.data).toEqual({ status: 'posted', igMediaId: 'M1', permalink: 'https://www.instagram.com/reel/X/', updatedAt: '2026-11-19T18:01:00.000Z' });
    expect(JSON.stringify(d.folders.get('data')!.get('a.json')!.data)).toBe(JSON.stringify(record(video('a'))));
  });

  it('shows a video as posted once its result is in _posted, even if the Mac\'s record still says ready', async () => {
    const d = fakeDrive();
    await d.api.putJson('data', 'a.json', record(video('a')));
    await d.api.putJson('posted', 'a.json', { status: 'posted', igMediaId: 'M1', updatedAt: '2026-11-19T18:01:00.000Z' });
    const store = createDrivePostStore({ api: d.api, dataFolderId: 'data', postedFolderId: 'posted' });
    expect((await store.list())[0]!.video).toMatchObject({ status: 'posted', igMediaId: 'M1' });
    expect((await store.get('a'))!.video).toMatchObject({ status: 'posted' });
  });

  it('updates its result in place on a second write instead of adding a second file', async () => {
    const d = fakeDrive();
    await d.api.putJson('data', 'a.json', record(video('a')));
    const store = createDrivePostStore({ api: d.api, dataFolderId: 'data', postedFolderId: 'posted' });
    await store.put({ ...(await store.get('a'))!, video: { ...video('a'), status: 'posting' } });
    await store.put({ ...(await store.get('a'))!, video: { ...video('a'), status: 'ready', error: 'Instagram said no' } });
    expect(d.folders.get('posted')!.size).toBe(1);
    expect(d.folders.get('posted')!.get('a.json')!.data).toMatchObject({ status: 'ready', error: 'Instagram said no' });
  });
});

describe('pullPosted', () => {
  const local = (...videos: Video[]): VideoStore & { all: () => Video[] } => {
    const rows = new Map(videos.map((v) => [v.videoId, record(v)]));
    return { list: async () => [...rows.values()], get: async (id) => rows.get(id) ?? null, put: async (s) => (rows.set(s.video.videoId, s), s), all: () => [...rows.values()].map((r) => r.video) };
  };

  it('copies a posting result onto the Mac\'s own record, so the Board shows it and the Mac never posts it again', async () => {
    const d = fakeDrive();
    await d.api.putJson('posted', 'a.json', { status: 'posted', igMediaId: 'M1', permalink: 'https://www.instagram.com/reel/X/', updatedAt: 't' });
    const store = local(video('a'));
    expect(await pullPosted({ api: d.api, postedFolderId: 'posted', store })).toEqual(['a']);
    expect(store.all()[0]).toMatchObject({ status: 'posted', igMediaId: 'M1', permalink: 'https://www.instagram.com/reel/X/' });
    expect(await pullPosted({ api: d.api, postedFolderId: 'posted', store })).toEqual([]); // nothing new the second time
  });

  it('copies a failure that needs a human, but ignores a retryable "ready" result and videos this Mac does not have', async () => {
    const d = fakeDrive();
    await d.api.putJson('posted', 'a.json', { status: 'failed', error: 'check Instagram', updatedAt: 't' });
    await d.api.putJson('posted', 'b.json', { status: 'ready', error: 'try again', updatedAt: 't' });
    await d.api.putJson('posted', 'ghost.json', { status: 'posted', igMediaId: 'Z', updatedAt: 't' });
    const store = local(video('a'), video('b'));
    expect(await pullPosted({ api: d.api, postedFolderId: 'posted', store })).toEqual(['a']);
    expect(store.all().find((v) => v.videoId === 'a')).toMatchObject({ status: 'failed', error: 'check Instagram' });
    expect(store.all().find((v) => v.videoId === 'b')).toMatchObject({ status: 'ready' });
  });
});
