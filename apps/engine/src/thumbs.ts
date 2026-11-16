import { execFile } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

/**
 * A picture of a reel for the Weekly plan table, so nobody has to open the Instagram link.
 * Order: the cache, then Instagram (thumbnail_url, needs IG_ACCESS_TOKEN), then a frame of the source video
 * if it is on this Mac (automation/work/<code>/source.mp4, read only). Pictures are cached in .data/thumbs.
 * The token is only ever sent to Instagram and never logged or returned.
 */
const SAFE_ID = /^\d{6,25}$/;
const SAFE_CODE = /^[A-Za-z0-9_-]{6,20}$/;

type Reply = { ok: boolean; status: number; json(): Promise<unknown>; arrayBuffer(): Promise<ArrayBuffer> };

export type ThumbDeps = {
  cacheDir: string;
  /** automation/work: one folder per reel code, each with source.mp4. */
  workDir: string;
  /** '' when not set. */
  igToken: string;
  fetchFn?: (url: string) => Promise<Reply>;
  /** Runs ffmpeg with these arguments; the last one is the output file. */
  ffmpeg?: (args: string[]) => Promise<void>;
};

const run = promisify(execFile);
const defaultFfmpeg = async (args: string[]) => void (await run('ffmpeg', args));

const exists = (p: string) => stat(p).then(() => true, () => false);

async function fromInstagram(id: string, deps: ThumbDeps): Promise<Buffer | null> {
  if (!deps.igToken) return null;
  const doFetch = deps.fetchFn ?? ((u: string) => fetch(u));
  try {
    const meta = await doFetch(`https://graph.instagram.com/${id}?fields=thumbnail_url,media_url,media_type&access_token=${encodeURIComponent(deps.igToken)}`);
    if (!meta.ok) return null;
    const j = (await meta.json()) as { thumbnail_url?: string; media_url?: string; media_type?: string };
    const url = j.thumbnail_url ?? (j.media_type === 'IMAGE' ? j.media_url : undefined);
    if (!url) return null;
    const img = await doFetch(url);
    return img.ok ? Buffer.from(await img.arrayBuffer()) : null;
  } catch {
    return null; // never surface the request: its URL carries the token
  }
}

async function fromLocalVideo(code: string, out: string, deps: ThumbDeps): Promise<Buffer | null> {
  if (!SAFE_CODE.test(code)) return null;
  const src = path.join(deps.workDir, code, 'source.mp4');
  if (!(await exists(src))) return null;
  try {
    await (deps.ffmpeg ?? defaultFfmpeg)(['-loglevel', 'error', '-y', '-ss', '1', '-i', src, '-frames:v', '1', '-vf', 'scale=270:-2', '-q:v', '4', out]);
    return await readFile(out);
  } catch {
    return null;
  }
}

/** The JPEG for a reel, or null when no source can supply one. */
export async function getThumb(id: string, code: string, deps: ThumbDeps): Promise<Buffer | null> {
  if (!SAFE_ID.test(id)) return null;
  const file = path.join(deps.cacheDir, `${id}.jpg`);
  if (await exists(file)) return readFile(file);
  await mkdir(deps.cacheDir, { recursive: true });

  const ig = await fromInstagram(id, deps);
  if (ig) {
    await writeFile(file, ig);
    return ig;
  }
  return fromLocalVideo(code, file, deps);
}
