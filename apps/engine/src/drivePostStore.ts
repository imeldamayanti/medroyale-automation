import { VIDEO_STATUSES, type Video } from '@mr/contracts';
import { z } from 'zod';
import type { GoogleApi } from './googleApi';
import { StoredVideoSchema, type StoredVideo, type VideoStore } from './store';

/**
 * The poster in the cloud sees the videos the Mac saved on Drive (`_data/<id>.json`, read only) and keeps its own results
 * apart, in `_posted/<id>.json`: status, Instagram id, link, error. Two writers never share one file, so the Mac saving an
 * older copy of a video cannot undo "posted", and the poster cannot overwrite an edit. A result in `_posted` always wins.
 */
const PostedSchema = z.object({
  status: z.enum(VIDEO_STATUSES),
  igMediaId: z.string().optional(),
  permalink: z.string().optional(),
  error: z.string().optional(),
  updatedAt: z.string(),
});
export type Posted = z.infer<typeof PostedSchema>;

type DriveApi = Pick<GoogleApi['drive'], 'list' | 'find' | 'getJson' | 'putJson'>;

const apply = (stored: StoredVideo, p: Posted | null): StoredVideo => {
  if (!p) return stored;
  const video: Video = { ...stored.video, status: p.status, igMediaId: p.igMediaId ?? stored.video.igMediaId, permalink: p.permalink ?? stored.video.permalink, error: p.error };
  return { ...stored, video };
};

export function createDrivePostStore(o: { api: DriveApi; dataFolderId: string; postedFolderId: string; now?: () => Date }): VideoStore {
  const now = o.now ?? (() => new Date());

  const readPosted = async (id: string): Promise<Posted | null> => {
    const parsed = PostedSchema.safeParse(await o.api.getJson(id).catch(() => null));
    return parsed.success ? parsed.data : null;
  };

  return {
    async list() {
      const posted = new Map((await o.api.list(o.postedFolderId)).map((f) => [f.name, f.id]));
      const out: StoredVideo[] = [];
      for (const f of await o.api.list(o.dataFolderId)) {
        if (!f.name.endsWith('.json')) continue;
        const parsed = StoredVideoSchema.safeParse(await o.api.getJson(f.id).catch(() => null));
        if (!parsed.success) continue;
        const postedId = posted.get(f.name);
        out.push(apply(parsed.data, postedId ? await readPosted(postedId) : null));
      }
      return out;
    },

    async get(id) {
      const name = `${id}.json`;
      const file = await o.api.find(o.dataFolderId, name);
      if (!file) return null;
      const parsed = StoredVideoSchema.safeParse(await o.api.getJson(file.id).catch(() => null));
      if (!parsed.success) return null;
      const posted = await o.api.find(o.postedFolderId, name);
      return apply(parsed.data, posted ? await readPosted(posted.id) : null);
    },

    /** Only the posting result is written, and only into `_posted`. */
    async put(stored) {
      const v = stored.video;
      const name = `${v.videoId}.json`;
      const result: Posted = { status: v.status, updatedAt: now().toISOString() };
      if (v.igMediaId) result.igMediaId = v.igMediaId;
      if (v.permalink) result.permalink = v.permalink;
      if (v.error) result.error = v.error;
      const existing = await o.api.find(o.postedFolderId, name);
      await o.api.putJson(o.postedFolderId, name, result, existing?.id);
      return stored;
    },
  };
}

/**
 * On the Mac: copies the poster's results onto the Mac's own records (every minute or so), so the Board shows "posted" and the
 * Mac never posts it again. Only a result that is final or needs a human is copied (`posting`, `posted`, `failed`); a `ready`
 * result is just a retry waiting for the next pass. Returns the video ids that changed.
 */
export async function pullPosted(o: { api: Pick<GoogleApi['drive'], 'list' | 'getJson'>; postedFolderId: string; store: VideoStore }): Promise<string[]> {
  const changed: string[] = [];
  for (const f of await o.api.list(o.postedFolderId)) {
    if (!f.name.endsWith('.json')) continue;
    const p = PostedSchema.safeParse(await o.api.getJson(f.id).catch(() => null));
    if (!p.success || !['posting', 'posted', 'failed'].includes(p.data.status)) continue;
    const local = await o.store.get(f.name.replace(/\.json$/, ''));
    if (!local) continue;
    const v = local.video;
    if (v.status === p.data.status && v.igMediaId === (p.data.igMediaId ?? v.igMediaId) && v.permalink === (p.data.permalink ?? v.permalink) && v.error === p.data.error) continue;
    await o.store.put(apply(local, p.data));
    changed.push(v.videoId);
  }
  return changed;
}
