import { readFile } from 'node:fs/promises';
import type { Video } from '@mr/contracts';
import type { HostedVideo, MediaHost } from './blobHost';
import type { VideoStore } from './store';

/**
 * Auto-post: posts a `ready` video to Instagram as a trial reel when its time has come (Instagram API with Instagram Login,
 * Content Publishing: put the MP4 on a temporary public link (`host`), create a container with that `video_url`, wait until
 * Instagram has processed it, publish, take the link down).
 *
 * Safety rules, all on purpose:
 *  - `off` does nothing, `dry-run` (the default) only says what it would post, `live` posts. Going live is a switch in .env.
 *  - Only an approved video is posted (`scheduleApprovedBy`), only once (`igMediaId`), and never a late one: a video more than
 *    `maxLateMs` past its time is left alone, because it would land at the wrong time of day.
 *  - The video is marked `posting` before anything is sent, so two passes can never post it twice.
 *  - A failure before publishing puts it back to `ready` with the reason. A failure at or after publishing is unclear (it may
 *    have gone up), so the video is `failed` and has to be checked on Instagram by hand before anyone retries.
 * The token stays in this process: it is never logged, returned or put in an error message.
 */
const IG = 'https://graph.instagram.com/v21.0';

export type PublishMode = 'off' | 'dry-run' | 'live';
export type Verdict = 'post' | 'waiting' | 'late' | 'not-approved' | 'not-armed' | 'skip';
export type Decision = {
  videoId: string;
  hook: string;
  postAtUk: string;
  action: 'would-post' | 'posted' | 'waiting' | 'late' | 'not-approved' | 'not-armed' | 'no-file' | 'failed';
  detail?: string;
};

export function decide(v: Video, now: Date, maxLateMs: number): Verdict {
  if (v.status !== 'ready' || v.igMediaId) return 'skip';
  if (!v.scheduleApprovedBy) return 'not-approved';
  // Posting is opt-in per video: "Upload otomatis" sets autoPost. Without it nothing posts by itself.
  if (!v.autoPost) return 'not-armed';
  const at = Date.parse(v.postAtUk);
  if (Number.isNaN(at) || now.getTime() < at) return 'waiting';
  return now.getTime() - at > maxLateMs ? 'late' : 'post';
}

export type PublishDeps = {
  token: string;
  store: VideoStore;
  mode: PublishMode;
  /** The exported MP4 of a video, or null when there is none on this Mac. */
  findFile: (v: Video) => Promise<{ path: string; size: number } | null>;
  /** Where the MP4 goes so Instagram can fetch it (`video_url`). Without one, the resumable upload is tried (this app's API refuses it). */
  host?: MediaHost;
  readBytes?: (file: string) => Promise<Uint8Array<ArrayBuffer>>;
  fetchFn?: typeof fetch;
  now?: () => Date;
  /** A video later than this past its time is not posted. Default 3 hours. */
  maxLateMs?: number;
  /** Wait between checks of Instagram's processing, and how many checks. Default 5 s and 60 (5 minutes). */
  pollMs?: number;
  pollTries?: number;
  log?: (message: string) => void;
};

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function createIgPublisher(d: PublishDeps) {
  const fetchFn = d.fetchFn ?? fetch;
  const now = d.now ?? (() => new Date());
  const maxLateMs = d.maxLateMs ?? 3 * 3600_000;
  const pollMs = d.pollMs ?? 5000;
  const pollTries = d.pollTries ?? 60;
  const log = d.log ?? ((m: string) => console.log(`instagram post: ${m}`));
  const readBytes = d.readBytes ?? ((file: string) => readFile(file));
  let igUserId: string | null = null;
  let running: Promise<Decision[]> | null = null;
  let lastTickAt: string | null = null;
  let lastDecisions: Decision[] = [];

  /** An error message that cannot carry the token. */
  const clean = (e: unknown): string => (e instanceof Error ? e.message : String(e)).split(d.token).join('[token]');

  async function graph(url: string, init: RequestInit = {}): Promise<Record<string, unknown>> {
    const res = await fetchFn(url, init);
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const err = body.error as { message?: string } | undefined;
      throw new Error(err?.message ?? `Instagram answered ${res.status}`);
    }
    return body;
  }
  const get = (path: string, fields: string) => graph(`${IG}/${path}?fields=${fields}&access_token=${encodeURIComponent(d.token)}`);
  const post = (path: string, form: Record<string, string>) =>
    graph(`${IG}/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ ...form, access_token: d.token }).toString(),
    });

  async function userId(): Promise<string> {
    igUserId ??= String((await get('me', 'user_id')).user_id ?? '');
    if (!igUserId) throw new Error('Instagram did not say which account this token belongs to');
    return igUserId;
  }

  async function waitUntilProcessed(containerId: string): Promise<void> {
    for (let i = 0; i < pollTries; i++) {
      const code = String((await get(containerId, 'status_code')).status_code ?? '');
      if (code === 'FINISHED') return;
      if (code === 'ERROR' || code === 'EXPIRED') throw new Error(`Instagram could not process the video (${code})`);
      await sleep(pollMs);
    }
    throw new Error('Instagram is still processing the video: it was not published');
  }

  async function save(videoId: string, fallback: Video, patch: Partial<Video>): Promise<void> {
    const latest = (await d.store.get(videoId)) ?? { video: fallback, hooks: [] };
    await d.store.put({ ...latest, video: { ...latest.video, ...patch } });
  }

  async function postOne(v: Video, file: { path: string; size: number }): Promise<Decision> {
    const base = { videoId: v.videoId, hook: v.hookText, postAtUk: v.postAtUk };
    let published = false;
    let hosted: HostedVideo | null = null;
    await save(v.videoId, v, { status: 'posting', error: undefined });
    try {
      const uid = await userId();
      const common = { media_type: 'REELS', caption: v.caption, trial_params: JSON.stringify({ graduation_strategy: v.trialStrategy }) };
      let container: Record<string, unknown>;
      if (d.host) {
        // This app's Reels publishing wants a link to the video (the resumable upload answers "video_url is required").
        hosted = await d.host.upload(file, v.videoId);
        container = await post(`${uid}/media`, { ...common, video_url: hosted.url });
      } else {
        container = await post(`${uid}/media`, { ...common, upload_type: 'resumable' });
        const up = await fetchFn(String(container.uri), {
          method: 'POST',
          headers: { Authorization: `OAuth ${d.token}`, offset: '0', file_size: String(file.size) },
          body: await readBytes(file.path),
        });
        if (!up.ok) throw new Error(`The video upload to Instagram failed (${up.status})`);
      }
      await waitUntilProcessed(String(container.id));
      // From here on a failure is unclear: the post may have gone up.
      published = true;
      const media = await post(`${uid}/media_publish`, { creation_id: String(container.id) });
      const igMediaId = String(media.id);
      const permalink = await get(igMediaId, 'permalink').then((r) => (typeof r.permalink === 'string' ? r.permalink : undefined)).catch(() => undefined);
      await save(v.videoId, v, { status: 'posted', igMediaId, permalink, error: undefined });
      log(`${v.videoId} posted as ${igMediaId}`);
      return { ...base, action: 'posted', detail: permalink };
    } catch (e) {
      const reason = clean(e);
      if (published) {
        const error = `Publishing may or may not have worked: check Instagram before posting this again. ${reason}`;
        await save(v.videoId, v, { status: 'failed', error });
        log(`${v.videoId} FAILED at publish: ${reason}`);
        return { ...base, action: 'failed', detail: error };
      }
      await save(v.videoId, v, { status: 'ready', error: reason });
      log(`${v.videoId} not posted: ${reason}`);
      return { ...base, action: 'failed', detail: reason };
    } finally {
      // The public link is only for Instagram to fetch the video: take it down whatever happened.
      if (hosted) await hosted.remove().catch((e: unknown) => log(`${v.videoId}: the temporary video link was not removed: ${clean(e)}`));
    }
  }

  async function run(): Promise<Decision[]> {
    if (d.mode === 'off') return [];
    const out: Decision[] = [];
    for (const { video: v } of await d.store.list()) {
      const verdict = decide(v, now(), maxLateMs);
      if (verdict === 'skip') continue;
      const base = { videoId: v.videoId, hook: v.hookText, postAtUk: v.postAtUk };
      if (verdict !== 'post') {
        out.push({ ...base, action: verdict });
        continue;
      }
      const file = await d.findFile(v);
      if (!file) {
        out.push({ ...base, action: 'no-file', detail: 'The exported MP4 is not on this Mac' });
        continue;
      }
      if (d.mode === 'dry-run') {
        log(`dry-run: would post ${v.videoId} "${v.hookText}" (${v.postAtUk})`);
        out.push({ ...base, action: 'would-post' });
        continue;
      }
      out.push(await postOne(v, file));
    }
    return out;
  }

  return {
    /** One pass over the saved videos. Two passes at once share one run, so nothing is posted twice. */
    tick(): Promise<Decision[]> {
      running ??= run()
        .then((r) => {
          lastTickAt = now().toISOString();
          lastDecisions = r;
          return r;
        })
        .finally(() => {
          running = null;
        });
      return running;
    },
    status: () => ({ mode: d.mode, lastTickAt, decisions: lastDecisions }),
  };
}
