import { mkdir, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * The video of a reel that is already on Instagram, for a trial reel render.
 * Order: automation/work/<code>/source.mp4 (read only), then a copy downloaded earlier (<cacheDir>/<code>/source.mp4),
 * then Instagram's media_url (needs IG_ACCESS_TOKEN), saved into the cache. Nothing is ever written to automation/work.
 * The token is only sent to Instagram and never logged or put in an error.
 */
const SAFE_CODE = /^[A-Za-z0-9_-]{6,40}$/;
const SAFE_ID = /^\d{6,25}$/;

type Reply = { ok: boolean; status: number; json(): Promise<unknown>; arrayBuffer(): Promise<ArrayBuffer> };

export type ReelSourceDeps = {
  /** automation/work: one folder per reel code. */
  workDir: string;
  /** Where downloaded reels are kept, e.g. .data/sources. */
  cacheDir: string;
  /** '' when not set. */
  igToken: string;
  fetchFn?: (url: string) => Promise<Reply>;
};

const exists = (p: string) => stat(p).then((s) => s.size > 0, () => false);

export async function findReelSource(code: string, mediaId: string, deps: ReelSourceDeps): Promise<string> {
  if (!SAFE_CODE.test(code)) throw new Error('Not a reel code');
  if (!SAFE_ID.test(mediaId)) throw new Error('Not an Instagram media id');

  const local = path.join(deps.workDir, code, 'source.mp4');
  if (await exists(local)) return local;
  const cached = path.join(deps.cacheDir, code, 'source.mp4');
  if (await exists(cached)) return cached;

  if (!deps.igToken) throw new Error(`The video of reel ${code} is not on this Mac, and IG_ACCESS_TOKEN is not set, so it cannot be downloaded from Instagram.`);
  const doFetch = deps.fetchFn ?? ((u: string) => fetch(u));
  let bytes: Buffer;
  try {
    const meta = await doFetch(`https://graph.instagram.com/${mediaId}?fields=media_url,media_type&access_token=${encodeURIComponent(deps.igToken)}`);
    if (!meta.ok) throw new Error(`status ${meta.status}`);
    const j = (await meta.json()) as { media_url?: string; media_type?: string };
    if (!j.media_url || j.media_type === 'IMAGE') throw new Error('no video link');
    const video = await doFetch(j.media_url);
    if (!video.ok) throw new Error(`video status ${video.status}`);
    bytes = Buffer.from(await video.arrayBuffer());
  } catch (e) {
    // The request URL carries the token: only say what went wrong, never echo the request or Instagram's message.
    const why = e instanceof Error && /^(status \d+|no video link|video status \d+)$/.test(e.message) ? e.message : 'network error';
    throw new Error(`Could not download reel ${code} from Instagram (${why}).`);
  }
  await mkdir(path.dirname(cached), { recursive: true });
  const tmp = `${cached}.part`;
  await writeFile(tmp, bytes);
  await rename(tmp, cached);
  return cached;
}
