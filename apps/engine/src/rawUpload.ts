import { markReady } from '@mr/contracts';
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
  /** `trash` is only used for edited videos: the raw draft goes to the Drive trash once the video is ready (plan step 7). */
  api: Pick<GoogleApi['drive'], 'find' | 'resumableUpload'> & Partial<Pick<GoogleApi['drive'], 'trash'>>;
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
  /** The id `findRaw` is asked about. Default: the video's engineId. A trial reel has no upload, so its exports sit under its own videoId. */
  fileKey?: (v: { engineId?: string; videoId: string; trial?: unknown }) => string | undefined;
};

export type UploadState = { videoId: string; kind?: 'edited'; state: 'waiting' | 'uploading' | 'done' | 'failed'; sentBytes: number; totalBytes: number; error?: string };

const MIME: Record<string, string> = { '.mov': 'video/quicktime', '.mp4': 'video/mp4', '.m4v': 'video/x-m4v', '.webm': 'video/webm' };

/** A file name Drive and file systems accept, short enough to read in a folder. */
export const safeName = (s: string): string => s.replace(/[\\/:*?"<>|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'video';

/**
 * After an export finishes: the videoId to send to Drive straight away, or null. Only an approved (scheduled) video goes
 * up by itself; anything earlier waits for "Send to Google Drive". `exportId` is the engine id, or a trial reel's own id.
 */
export function approvedForExport(list: { video: { videoId: string; engineId?: string; status: string; trial?: unknown } }[], exportId: string): string | null {
  const hit = list.find(({ video: v }) => v.engineId === exportId || (v.trial && v.videoId === exportId));
  // `ready` too: a re-render after a hook change replaces the file on Drive.
  return hit && (hit.video.status === 'scheduled' || hit.video.status === 'ready') ? hit.video.videoId : null;
}

export function createRawUploader(d: RawDeps) {
  const edited = d.kind === 'edited';
  const field = edited ? 'finalDriveId' : 'rawDriveId';
  const tag = edited ? ({ kind: 'edited' } as const) : {};
  const fileKey = d.fileKey ?? ((v: { engineId?: string }) => v.engineId);
  const uploads = new Map<string, UploadState>();
  /** The export already on Drive, per video, so the same export is not looked up again every minute. */
  const sent = new Map<string, string>();
  const queue = new Set<string>();
  let running: Promise<void> | null = null;

  async function one(videoId: string): Promise<void> {
    const stored = await d.store.get(videoId);
    const key = stored && fileKey(stored.video);
    if (!stored || !key || (!edited && stored.video[field])) return;
    const raw = await d.findRaw(key);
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
    // An approved (scheduled) video whose final MP4 is now on Drive becomes ready to post.
    const next = edited ? markReady({ ...latest.video, finalDriveId: id }) : { ...latest.video, [field]: id };
    if (latest.video[field] !== id || next.status !== latest.video.status) await d.store.put({ ...latest, video: next });
    // Plan step 7: once ready, the raw game in _draft goes to the Drive trash (restorable for 30 days). The copy on this Mac
    // stays. A failure here is only logged: the reel is ready either way.
    if (edited && next.status === 'ready' && latest.video.status !== 'ready' && next.rawDriveId && d.api.trash) {
      await d.api.trash(next.rawDriveId).catch((e: unknown) => console.log(`trash draft of ${videoId} failed: ${e instanceof Error ? e.message : e}`));
    }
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
        const key = fileKey(v);
        if (!key) continue;
        if (!edited) {
          if (!v.rawDriveId) queue.add(v.videoId);
          continue;
        }
        const file = await d.findRaw(key);
        if (file && (sent.get(v.videoId) !== file.version || !v.finalDriveId)) queue.add(v.videoId);
      }
    },
    status: (): UploadState[] => [...uploads.values()],
  };
}
