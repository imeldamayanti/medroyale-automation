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
  /** The Drive folder the files go to (`_draft` for raw games, `edited-video` for exports). */
  draftFolderId: () => Promise<string>;
  /**
   * The file to upload for an engine upload, or null when there is none (yet). For `kind: 'edited'` this is the exported MP4
   * and `version` says which export it is, so a new export of the same video goes up as a new file.
   */
  findRaw: (engineId: string) => Promise<{ path: string; size: number; version?: string } | null>;
  readBytes: (file: string, start: number, end: number) => Promise<Uint8Array>;
  /** `raw` (default): the game as filmed, recorded as `rawDriveId`. `edited`: the exported reel, recorded as `finalDriveId`. */
  kind?: 'raw' | 'edited';
};

export type UploadState = { videoId: string; kind?: 'edited'; state: 'waiting' | 'uploading' | 'done' | 'failed'; sentBytes: number; totalBytes: number; error?: string };

const MIME: Record<string, string> = { '.mov': 'video/quicktime', '.mp4': 'video/mp4', '.m4v': 'video/x-m4v', '.webm': 'video/webm' };

/** A file name Drive and file systems accept, short enough to read in a folder. */
export const safeName = (s: string): string => s.replace(/[\\/:*?"<>|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'video';

export function createRawUploader(d: RawDeps) {
  const edited = d.kind === 'edited';
  const field = edited ? 'finalDriveId' : 'rawDriveId';
  const tag = edited ? ({ kind: 'edited' } as const) : {};
  const uploads = new Map<string, UploadState>();
  /** The export already on Drive, per video, so the same export is not looked up again every minute. */
  const sent = new Map<string, string>();
  const queue = new Set<string>();
  let running: Promise<void> | null = null;

  async function one(videoId: string): Promise<void> {
    const stored = await d.store.get(videoId);
    if (!stored || !stored.video.engineId || (!edited && stored.video[field])) return;
    const raw = await d.findRaw(stored.video.engineId);
    if (!raw) return;
    // Same export already up, and the video still knows it: nothing to do. (A save that lost the id sends us on to re-link it.)
    if (edited && sent.get(videoId) === raw.version && stored.video.finalDriveId) return;

    const ext = path.extname(raw.path).toLowerCase();
    const name = `${videoId} ${safeName(stored.video.episode)}${edited ? ` (edited${raw.version ? ` ${raw.version}` : ''})` : ''}${ext}`;
    uploads.set(videoId, { videoId, ...tag, state: 'uploading', sentBytes: 0, totalBytes: raw.size });
    const draft = await d.draftFolderId();
    let id = (await d.api.find(draft, name))?.id; // an earlier attempt may have finished already
    if (!id) {
      id = await d.api.resumableUpload({
        parentId: draft,
        name,
        mimeType: MIME[ext] ?? 'application/octet-stream',
        size: raw.size,
        read: (s, e) => d.readBytes(raw.path, s, e),
        onProgress: (n) => uploads.set(videoId, { videoId, ...tag, state: 'uploading', sentBytes: n, totalBytes: raw.size }),
      });
    }
    // The video may have been edited while the file was going up: put the id on the newest copy.
    const latest = (await d.store.get(videoId)) ?? stored;
    if (latest.video[field] !== id) await d.store.put({ ...latest, video: { ...latest.video, [field]: id } });
    if (raw.version) sent.set(videoId, raw.version);
    uploads.set(videoId, { videoId, ...tag, state: 'done', sentBytes: raw.size, totalBytes: raw.size });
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
        uploads.set(id, { videoId: id, ...tag, state: 'failed', sentBytes: cur?.sentBytes ?? 0, totalBytes: cur?.totalBytes ?? 0, error: e instanceof Error ? e.message : String(e) });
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
    /**
     * Every saved video whose file is not on Drive yet: the raw game, or for edited videos any export that is
     * not the one already uploaded (so call it again every minute or so to pick up new exports).
     */
    async enqueueMissing(): Promise<void> {
      for (const s of await d.store.list()) {
        const v = s.video;
        if (!v.engineId) continue;
        if (!edited) {
          if (!v.rawDriveId) queue.add(v.videoId);
          continue;
        }
        const file = await d.findRaw(v.engineId);
        if (file && (sent.get(v.videoId) !== file.version || !v.finalDriveId)) queue.add(v.videoId);
      }
    },
    status: (): UploadState[] => [...uploads.values()],
  };
}
