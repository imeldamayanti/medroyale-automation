import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Video } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { createFileStore, keepDriveIds, type StoredVideo } from './store';

const video = (id: string, createdAt: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt, createdBy: 'imelda', episode: 'SHO vs Registrar', styleId: 'blue', status: 'hook_pending',
  hookText: '', hookSource: 'manual', caption: '', postAtUk: '2026-11-17T18:00:00.000Z', trialStrategy: 'SS_PERFORMANCE', ...over,
});
const stored = (id: string, createdAt: string, over: Partial<Video> = {}): StoredVideo => ({
  video: video(id, createdAt, over),
  hooks: [{ videoId: id, rank: 1, text: 'F2 vs Registrar. No mercy.', reason: 'Rank contrast', evidenceReelIds: [] }],
});
const tmp = () => path.join(mkdtempSync(path.join(os.tmpdir(), 'store-')), 'videos');

describe('createFileStore', () => {
  it('saves a video with its hooks and reads it back', async () => {
    const store = createFileStore(tmp());
    await store.put(stored('abc-123', '2026-11-16T03:00:00.000Z'));
    expect(await store.get('abc-123')).toEqual(stored('abc-123', '2026-11-16T03:00:00.000Z'));
  });

  it('is still there after a restart (a new store on the same folder)', async () => {
    const dir = tmp();
    await createFileStore(dir).put(stored('abc-123', '2026-11-16T03:00:00.000Z'));
    expect((await createFileStore(dir).list()).map((s) => s.video.videoId)).toEqual(['abc-123']);
  });

  it('lists the newest video first', async () => {
    const store = createFileStore(tmp());
    await store.put(stored('old-1', '2026-11-10T03:00:00.000Z'));
    await store.put(stored('new-1', '2026-11-16T03:00:00.000Z'));
    expect((await store.list()).map((s) => s.video.videoId)).toEqual(['new-1', 'old-1']);
  });

  it('replaces the saved copy when the same video is saved again', async () => {
    const store = createFileStore(tmp());
    await store.put(stored('abc-123', '2026-11-16T03:00:00.000Z', { status: 'hook_pending' }));
    await store.put(stored('abc-123', '2026-11-16T03:00:00.000Z', { status: 'scheduled', hookText: 'F2 vs Registrar. No mercy.' }));
    const all = await store.list();
    expect(all).toHaveLength(1);
    expect(all[0]!.video.status).toBe('scheduled');
  });

  it('returns null for a video it does not have', async () => {
    expect(await createFileStore(tmp()).get('missing-1')).toBeNull();
  });

  it('leaves no temporary file behind', async () => {
    const dir = tmp();
    await createFileStore(dir).put(stored('abc-123', '2026-11-16T03:00:00.000Z'));
    expect(readdirSync(dir)).toEqual(['abc-123.json']);
  });

  it('refuses ids that could leave the folder, and data that is not a video', async () => {
    const store = createFileStore(tmp());
    await expect(store.put(stored('../escape', '2026-11-16T03:00:00.000Z'))).rejects.toThrow(/id/i);
    await expect(store.put({ video: { videoId: 'bad-1' }, hooks: [] } as unknown as StoredVideo)).rejects.toThrow();
    await expect(store.get('../../etc/passwd')).rejects.toThrow(/id/i);
  });

  it('skips a damaged file instead of failing the whole list', async () => {
    const dir = tmp();
    const store = createFileStore(dir);
    await store.put(stored('good-1', '2026-11-16T03:00:00.000Z'));
    writeFileSync(path.join(dir, 'broken-1.json'), '{ not json');
    expect((await store.list()).map((s) => s.video.videoId)).toEqual(['good-1']);
  });
});

describe('keepDriveIds', () => {
  const at = '2026-11-16T03:00:00.000Z';

  it('keeps the Drive ids the engine wrote when the web app saves its older copy of the video', () => {
    const previous = stored('v-1', at, { rawDriveId: 'RAW', finalDriveId: 'FINAL' });
    const fromWeb = stored('v-1', at, { hookText: 'New hook.' });
    expect(keepDriveIds(fromWeb, previous).video).toMatchObject({ hookText: 'New hook.', rawDriveId: 'RAW', finalDriveId: 'FINAL' });
  });

  it('keeps a ready video ready when the web app saves its older "scheduled" copy', () => {
    const previous = stored('v-1', at, { status: 'ready', finalDriveId: 'FINAL' });
    const fromWeb = stored('v-1', at, { status: 'scheduled', caption: 'Edited caption' });
    expect(keepDriveIds(fromWeb, previous).video).toMatchObject({ status: 'ready', finalDriveId: 'FINAL', caption: 'Edited caption' });
  });

  it('never makes a video ready by itself: only a fresh upload of the final MP4 does that', () => {
    const previous = stored('v-1', at, { status: 'schedule_pending', finalDriveId: 'OLD-EXPORT' });
    const approved = stored('v-1', at, { status: 'scheduled' });
    expect(keepDriveIds(approved, previous).video.status).toBe('scheduled');
  });

  it('keeps a video that is being posted, or is posted, as it is when the web app saves its older "ready" copy', () => {
    for (const status of ['posting', 'posted'] as const) {
      const previous = stored('v-1', at, { status, finalDriveId: 'FINAL', igMediaId: status === 'posted' ? 'MEDIA' : undefined, permalink: status === 'posted' ? 'https://www.instagram.com/reel/X/' : undefined });
      const fromWeb = stored('v-1', at, { status: 'ready', caption: 'Edited caption' });
      const out = keepDriveIds(fromWeb, previous).video;
      expect(out.status).toBe(status);
      expect(out.igMediaId).toBe(previous.video.igMediaId);
      expect(out.permalink).toBe(previous.video.permalink);
    }
  });

  it('lets an id the save carries win', () => {
    const previous = stored('v-1', at, { finalDriveId: 'OLD' });
    expect(keepDriveIds(stored('v-1', at, { finalDriveId: 'NEW' }), previous).video.finalDriveId).toBe('NEW');
  });

  it('changes nothing for a video that is saved for the first time', () => {
    const first = stored('v-1', at);
    expect(keepDriveIds(first, null)).toEqual(first);
  });
});
