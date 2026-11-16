import type { Video } from '@mr/contracts';
import { describe, expect, it, vi } from 'vitest';
import { createRawUploader, safeName, type RawDeps } from './rawUpload';
import type { StoredVideo, VideoStore } from './store';

const video = (id: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt: '2026-11-16T03:00:00.000Z', createdBy: 'imelda', episode: 'Round of 16 · Dr A vs Dr B', styleId: 'blue', status: 'hook_pending',
  hookText: '', hookSource: 'manual', caption: '', postAtUk: '2026-11-17T18:00:00.000Z', trialStrategy: 'SS_PERFORMANCE', engineId: `eng-${id}`, ...over,
});

function setup(over: Partial<RawDeps> = {}, videos: Video[] = [video('v-1')]) {
  const items = new Map<string, StoredVideo>(videos.map((v) => [v.videoId, { video: v, hooks: [] }]));
  const store: VideoStore = { list: async () => [...items.values()], get: async (id) => items.get(id) ?? null, put: async (s) => { items.set(s.video.videoId, s); return s; } };
  const calls = { upload: [] as { name: string; parentId: string; mimeType: string; size: number }[], find: 0, active: 0, maxActive: 0 };
  const api = {
    find: vi.fn(async () => { calls.find++; return null as { id: string; name: string } | null; }),
    resumableUpload: vi.fn(async (u: { parentId: string; name: string; mimeType: string; size: number; onProgress?: (n: number) => void }) => {
      calls.active++; calls.maxActive = Math.max(calls.maxActive, calls.active);
      calls.upload.push({ name: u.name, parentId: u.parentId, mimeType: u.mimeType, size: u.size });
      u.onProgress?.(Math.floor(u.size / 2));
      await Promise.resolve();
      calls.active--;
      return `DRIVE-${calls.upload.length}`;
    }),
  };
  const uploader = createRawUploader({ api, store, draftFolderId: async () => 'DRAFT', findRaw: async (engineId) => ({ path: `/data/${engineId}/raw.mov`, size: 1000 }), readBytes: async (_p, s, e) => new Uint8Array(e - s), ...over });
  return { uploader, items, api, calls };
}

describe('safeName', () => {
  it('drops characters Drive and file systems dislike, and keeps names short', () => {
    expect(safeName('Round: 16 / "Dr A" vs <Dr B>?')).toBe('Round 16 Dr A vs Dr B');
    expect(safeName('x'.repeat(200))).toHaveLength(80);
    expect(safeName('///')).toBe('video');
  });
});

describe('createRawUploader', () => {
  it('uploads the raw file into _draft, then records its Drive id on the video', async () => {
    const { uploader, items, calls } = setup();
    uploader.enqueue('v-1');
    await uploader.flush();
    expect(calls.upload).toEqual([{ name: 'v-1 Round of 16 · Dr A vs Dr B.mov', parentId: 'DRAFT', mimeType: 'video/quicktime', size: 1000 }]);
    expect(items.get('v-1')!.video.rawDriveId).toBe('DRIVE-1');
    expect(uploader.status()).toEqual([{ videoId: 'v-1', state: 'done', sentBytes: 1000, totalBytes: 1000 }]);
  });

  it('does nothing for a video that already has its Drive id, has no engine upload, or whose file is gone', async () => {
    const a = setup({}, [video('has-1', { rawDriveId: 'X' }), video('no-engine-1', { engineId: undefined })]);
    a.uploader.enqueue('has-1');
    a.uploader.enqueue('no-engine-1');
    await a.uploader.flush();
    expect(a.api.resumableUpload).not.toHaveBeenCalled();
    const b = setup({ findRaw: async () => null });
    b.uploader.enqueue('v-1');
    await b.uploader.flush();
    expect(b.api.resumableUpload).not.toHaveBeenCalled();
  });

  it('reuses a file an earlier attempt already put in _draft instead of uploading twice', async () => {
    const { uploader, items, api } = setup();
    api.find.mockResolvedValueOnce({ id: 'ALREADY-THERE', name: 'v-1 Round of 16 · Dr A vs Dr B.mov' });
    uploader.enqueue('v-1');
    await uploader.flush();
    expect(api.resumableUpload).not.toHaveBeenCalled();
    expect(items.get('v-1')!.video.rawDriveId).toBe('ALREADY-THERE');
  });

  it('keeps a failed upload, says why, and succeeds on the next flush', async () => {
    const { uploader, items, api } = setup();
    api.resumableUpload.mockRejectedValueOnce(new Error('The upload to Drive failed after 5 retries: network down'));
    uploader.enqueue('v-1');
    await uploader.flush();
    expect(uploader.status()[0]).toMatchObject({ videoId: 'v-1', state: 'failed', error: 'The upload to Drive failed after 5 retries: network down' });
    expect(items.get('v-1')!.video.rawDriveId).toBeUndefined();
    await uploader.flush();
    expect(uploader.status()[0]!.state).toBe('done');
    expect(items.get('v-1')!.video.rawDriveId).toBeDefined();
  });

  it('uploads one video at a time', async () => {
    const { uploader, calls } = setup({}, [video('v-1'), video('v-2'), video('v-3')]);
    ['v-1', 'v-2', 'v-3'].forEach((id) => uploader.enqueue(id));
    await uploader.flush();
    expect(calls.upload).toHaveLength(3);
    expect(calls.maxActive).toBe(1);
  });

  it('shows progress while a file is going up', async () => {
    const seen: number[] = [];
    const { uploader, api } = setup();
    api.resumableUpload.mockImplementationOnce(async (u: { onProgress?: (n: number) => void }) => {
      u.onProgress?.(400);
      seen.push(uploader.status()[0]!.sentBytes);
      return 'DRIVE-X';
    });
    uploader.enqueue('v-1');
    await uploader.flush();
    expect(seen).toEqual([400]);
  });

  it('queues every saved video that still has no Drive copy of its raw file', async () => {
    const { uploader, calls } = setup({}, [video('v-1'), video('v-2', { rawDriveId: 'X' }), video('v-3')]);
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(calls.upload.map((u) => u.name.split(' ')[0]).sort()).toEqual(['v-1', 'v-3']);
  });

  it('keeps the edits made while the upload was running', async () => {
    const { uploader, items, api } = setup();
    api.resumableUpload.mockImplementationOnce(async () => {
      const cur = items.get('v-1')!;
      items.set('v-1', { ...cur, video: { ...cur.video, hookText: 'Typed during the upload.' } });
      return 'DRIVE-Y';
    });
    uploader.enqueue('v-1');
    await uploader.flush();
    expect(items.get('v-1')!.video).toMatchObject({ hookText: 'Typed during the upload.', rawDriveId: 'DRIVE-Y' });
  });
});

describe('createRawUploader for edited videos', () => {
  const exported = (version: string) => async (engineId: string) => ({ path: `/data/${engineId}/export/reel.mp4`, size: 500, version });
  const edited = (over: Partial<RawDeps> = {}, videos?: Video[]) => setup({ kind: 'edited', draftFolderId: async () => 'EDITED', findRaw: exported('v1'), ...over }, videos);

  it('uploads the exported MP4 into the edited folder and records finalDriveId, not rawDriveId', async () => {
    const { uploader, items, calls } = edited();
    uploader.enqueue('v-1');
    await uploader.flush();
    expect(calls.upload).toEqual([{ name: 'v-1 Round of 16 · Dr A vs Dr B (edited v1).mp4', parentId: 'EDITED', mimeType: 'video/mp4', size: 500 }]);
    expect(items.get('v-1')!.video).toMatchObject({ finalDriveId: 'DRIVE-1' });
    expect(items.get('v-1')!.video.rawDriveId).toBeUndefined();
    expect(uploader.status()).toEqual([{ videoId: 'v-1', kind: 'edited', state: 'done', sentBytes: 500, totalBytes: 500 }]);
  });

  it('skips a video that has not been exported yet', async () => {
    const { uploader, api } = edited({ findRaw: async () => null });
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(api.resumableUpload).not.toHaveBeenCalled();
  });

  it('uploads again after a new export, but never the same export twice', async () => {
    let version = 'v1';
    const { uploader, items, calls } = edited({ findRaw: async (id) => exported(version)(id) });
    await uploader.enqueueMissing();
    await uploader.flush();
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(calls.upload).toHaveLength(1);
    version = 'v2';
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(calls.upload.map((u) => u.name)).toEqual(['v-1 Round of 16 · Dr A vs Dr B (edited v1).mp4', 'v-1 Round of 16 · Dr A vs Dr B (edited v2).mp4']);
    expect(items.get('v-1')!.video.finalDriveId).toBe('DRIVE-2');
  });

  it('after a restart reuses the file already on Drive for this export instead of uploading it again', async () => {
    const { uploader, items, api } = edited({}, [video('v-1', { finalDriveId: 'OLD' })]);
    api.find.mockResolvedValueOnce({ id: 'OLD', name: 'v-1 Round of 16 · Dr A vs Dr B (edited v1).mp4' });
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(api.resumableUpload).not.toHaveBeenCalled();
    expect(items.get('v-1')!.video.finalDriveId).toBe('OLD');
  });
});

describe('createRawUploader when a save wipes the id of an export that is already on Drive', () => {
  it('puts the id back from the file on Drive, without uploading it again', async () => {
    const { uploader, items, api } = setup({ kind: 'edited', draftFolderId: async () => 'EDITED', findRaw: async (id) => ({ path: `/data/${id}/export/reel.mp4`, size: 500, version: 'v1' }) });
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(items.get('v-1')!.video.finalDriveId).toBe('DRIVE-1');
    const cur = items.get('v-1')!;
    items.set('v-1', { ...cur, video: { ...cur.video, finalDriveId: undefined } });
    api.find.mockResolvedValueOnce({ id: 'DRIVE-1', name: 'v-1 Round of 16 · Dr A vs Dr B (edited v1).mp4' });
    await uploader.enqueueMissing();
    await uploader.flush();
    expect(api.resumableUpload).toHaveBeenCalledTimes(1);
    expect(items.get('v-1')!.video.finalDriveId).toBe('DRIVE-1');
  });
});
