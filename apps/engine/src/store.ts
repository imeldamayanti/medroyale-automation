import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { HookSuggestionSchema, VideoSchema } from '@mr/contracts';
import { z } from 'zod';

/**
 * Where the web app's video records live, so a refresh does not lose them. One JSON file per video.
 * It is an interface on purpose: today a folder on this Mac, later a Google Sheet (tab `Videos`) with the
 * files on Drive. The screens only ever see the web app's DataSource, so the swap does not touch them.
 */
export const StoredVideoSchema = z.object({ video: VideoSchema, hooks: z.array(HookSuggestionSchema) });
export type StoredVideo = z.infer<typeof StoredVideoSchema>;

/**
 * The Drive ids (raw game, exported reel) are written by the engine in the background. The web app saves its own copy of the
 * video, which may be older and not have them: keep the ones already stored unless the save brings its own.
 */
export function keepDriveIds(incoming: StoredVideo, previous: StoredVideo | null): StoredVideo {
  if (!previous) return incoming;
  const video = { ...incoming.video };
  video.rawDriveId ??= previous.video.rawDriveId;
  video.finalDriveId ??= previous.video.finalDriveId;
  // `ready` is set by the engine when the final MP4 is uploaded (markReady): an older "scheduled" copy from the web must not undo
  // it. A save never makes a video ready by itself, since its finalDriveId may be an export from before the approval.
  if (previous.video.status === 'ready' && video.status === 'scheduled') video.status = 'ready';
  // The same for auto-post: a video being posted, or posted, and the Instagram id and link the engine wrote, stay as they are.
  video.autoPost ??= previous.video.autoPost;
  video.igMediaId ??= previous.video.igMediaId;
  video.permalink ??= previous.video.permalink;
  if ((previous.video.status === 'posting' || previous.video.status === 'posted') && (video.status === 'scheduled' || video.status === 'ready')) {
    video.status = previous.video.status;
  }
  return { ...incoming, video };
}

export interface VideoStore {
  list(): Promise<StoredVideo[]>;
  get(id: string): Promise<StoredVideo | null>;
  put(stored: StoredVideo): Promise<StoredVideo>;
}

const SAFE_ID = /^[A-Za-z0-9_-]{1,60}$/;
const checkId = (id: string): string => {
  if (!SAFE_ID.test(id)) throw new Error('Not a valid video id');
  return id;
};

export function createFileStore(dir: string): VideoStore {
  const file = (id: string) => path.join(dir, `${checkId(id)}.json`);

  return {
    async list() {
      const names = await readdir(dir).catch(() => [] as string[]);
      const out: StoredVideo[] = [];
      for (const name of names) {
        if (!name.endsWith('.json')) continue;
        try {
          out.push(StoredVideoSchema.parse(JSON.parse(await readFile(path.join(dir, name), 'utf8'))));
        } catch {
          console.log(`store: skipped unreadable ${name}`);
        }
      }
      return out.sort((a, b) => b.video.createdAt.localeCompare(a.video.createdAt));
    },

    async get(id) {
      const target = file(id);
      try {
        return StoredVideoSchema.parse(JSON.parse(await readFile(target, 'utf8')));
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
        throw e;
      }
    },

    async put(stored) {
      const valid = StoredVideoSchema.parse(stored);
      const target = file(valid.video.videoId);
      await mkdir(dir, { recursive: true });
      // Write beside it, then rename: a crash mid-write never leaves a half-written record.
      const tmp = `${target}.tmp`;
      await writeFile(tmp, JSON.stringify(valid, null, 2));
      await rename(tmp, target);
      return valid;
    },
  };
}
