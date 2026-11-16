import path from 'node:path';
import type { GoogleApi } from './googleApi';
import type { VideoStore } from './store';

/**
 * Puts the raw game of every upload on Drive (folder `_draft`) after the local copy exists, in the background, one
 * video at a time. The Drive id goes onto the video (`rawDriveId`), which the Sheet row and the JSON record then show.
 * The local file is only ever read. A failed upload is kept and retried, and a file an earlier attempt already finished
 * is reused, so a restart never uploads the same game twice.
 */
export type RawDeps = {
  api: Pick<GoogleApi['drive'], 'find' | 'resumableUpload'>;
  store: VideoStore;
  draftFolderId: () => Promise<string>;
  /** The raw file of an engine upload, or null when it is gone. */
  findRaw: (engineId: string) => Promise<{ path: string; size: number } | null>;
  readBytes: (file: string, start: number, end: number) => Promise<Uint8Array>;
};

export type UploadState = { videoId: string; state: 'waiting' | 'uploading' | 'done' | 'failed'; sentBytes: number; totalBytes: number; error?: string };

const MIME: Record<string, string> = { '.mov': 'video/quicktime', '.mp4': 'video/mp4', '.m4v': 'video/x-m4v', '.webm': 'video/webm' };

/** A file name Drive and file systems accept, short enough to read in a folder. */
export const safeName = (s: string): string => s.replace(/[\\/:*?"<>|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'video';

export function createRawUploader(d: RawDeps) {
  const uploads = new Map<string, UploadState>();
  const queue = new Set<string>();
  let running: Promise<void> | null = null;

  async function one(videoId: string): Promise<void> {
    const stored = await d.store.get(videoId);
    if (!stored || !stored.video.engineId || stored.video.rawDriveId) return;
    const raw = await d.findRaw(stored.video.engineId);
    if (!raw) return;

    const ext = path.extname(raw.path).toLowerCase();
    const name = `${videoId} ${safeName(stored.video.episode)}${ext}`;
    uploads.set(videoId, { videoId, state: 'uploading', sentBytes: 0, totalBytes: raw.size });
    const draft = await d.draftFolderId();
    let id = (await d.api.find(draft, name))?.id; // an earlier attempt may have finished already
    if (!id) {
      id = await d.api.resumableUpload({
        parentId: draft,
        name,
        mimeType: MIME[ext] ?? 'application/octet-stream',
        size: raw.size,
        read: (s, e) => d.readBytes(raw.path, s, e),
        onProgress: (n) => uploads.set(videoId, { videoId, state: 'uploading', sentBytes: n, totalBytes: raw.size }),
      });
    }
    // The video may have been edited while the file was going up: put the id on the newest copy.
    const latest = (await d.store.get(videoId)) ?? stored;
    await d.store.put({ ...latest, video: { ...latest.video, rawDriveId: id } });
    uploads.set(videoId, { videoId, state: 'done', sentBytes: raw.size, totalBytes: raw.size });
  }

  async function drain(): Promise<void> {
    // Videos queued while one is uploading are picked up in this same pass; a failed one waits for the next flush.
    const tried = new Set<string>();
    for (;;) {
      const id = [...queue].find((q) => !tried.has(q));
      if (!id) return;
      tried.add(id);
      try {
        await one(id);
        queue.delete(id);
      } catch (e) {
        const cur = uploads.get(id);
        uploads.set(id, { videoId: id, state: 'failed', sentBytes: cur?.sentBytes ?? 0, totalBytes: cur?.totalBytes ?? 0, error: e instanceof Error ? e.message : String(e) });
      }
    }
  }

  const flush = (): Promise<void> => {
    running ??= drain().finally(() => {
      running = null;
    });
    return running;
  };

  return {
    enqueue(videoId: string): void {
      queue.add(videoId);
      void flush();
    },
    flush,
    /** At start-up: every saved video whose raw game is not on Drive yet. */
    async enqueueMissing(): Promise<void> {
      for (const s of await d.store.list()) if (s.video.engineId && !s.video.rawDriveId) queue.add(s.video.videoId);
    },
    status: (): UploadState[] => [...uploads.values()],
  };
}
