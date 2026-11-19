import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { NotionClient } from './notion';

/**
 * "Refresh from Instagram" on the Weekly plan: pulls every post and its insights from the Instagram API and writes them
 * into the Notion database IG Sources (one row per ig_media_id). Same fields as automation/sync_sources.py, so both can
 * run against the same database. Runs in the background; the web app polls status().
 * The token stays in this process: it is never logged, returned or put in an error message.
 */
const IG = 'https://graph.instagram.com/v21.0';
const REEL_METRICS = 'views,reach,saved,shares,likes,comments,ig_reels_avg_watch_time,reels_skip_rate';
const BASIC_METRICS = 'views,reach,saved,shares,likes,comments';
/** Posts handled at once. Notion allows about 3 requests a second, so this stays low. */
const WORKERS = 3;

export type Media = {
  id: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  permalink?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
  media_url?: string;
};

export type SyncStatus = {
  state: 'idle' | 'running' | 'done' | 'error';
  total: number;
  done: number;
  created: number;
  updated: number;
  /** Posts whose row could not be written (the rest still went through). */
  failed: number;
  startedAt?: string;
  finishedAt?: string;
  error?: string;
};

type Reply = { ok: boolean; status: number; json(): Promise<unknown> };
export type IgFetch = (url: string) => Promise<Reply>;
export type Probe = (url: string) => Promise<number | null>;
type Notion = Pick<NotionClient, 'sourceIndex' | 'saveSource'>;

export type IgSyncOptions = {
  token: string;
  notion: Notion;
  fetchFn?: IgFetch;
  /** Seconds of a video at a URL; null when it cannot be read. */
  probe?: Probe;
  now?: () => Date;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

const rich = (s: string) => {
  const parts: { type: 'text'; text: { content: string } }[] = [];
  for (let i = 0; i < s.length && parts.length < 10; i += 2000) parts.push({ type: 'text', text: { content: s.slice(i, i + 2000) } });
  return { rich_text: parts };
};
const numberProp = (v: unknown) => ({ number: typeof v === 'number' ? v : null });
/** Instagram writes "+0000"; Notion wants "+00:00". */
const notionTime = (raw?: string) => (raw ? raw.replace(/\+0000$/, '+00:00') : null);

/** Insight values come either as values[0].value or as total_value.value. */
export function metricMap(payload: Json): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of (payload.data as Json[] | undefined) ?? []) {
    const v = item.values?.[0]?.value ?? item.total_value?.value;
    if (typeof v === 'number') out[item.name as string] = v;
  }
  return out;
}

/** The IG Sources row for one post, field for field as in sync_sources.py. */
export function sourceProperties(m: Media, ins: Record<string, number>, syncedAt: string): Json {
  const caption = m.caption ?? '';
  const watch = ins.ig_reels_avg_watch_time;
  const published = notionTime(m.timestamp);
  return {
    name: { title: [{ type: 'text', text: { content: caption.split(/\s+/).filter(Boolean).join(' ').slice(0, 80) || m.id } }] },
    ig_media_id: rich(m.id),
    permalink: { url: m.permalink || null },
    published_at: { date: published ? { start: published } : null },
    caption: rich(caption),
    media_product_type: rich(m.media_product_type || m.media_type || ''),
    views: numberProp(ins.views),
    reach: numberProp(ins.reach),
    avg_watch_time_s: numberProp(typeof watch === 'number' ? Math.round(watch / 10) / 100 : null),
    skip_rate: numberProp(ins.reels_skip_rate),
    likes: numberProp(ins.likes ?? m.like_count),
    comments: numberProp(ins.comments ?? m.comments_count),
    shares: numberProp(ins.shares),
    saved: numberProp(ins.saved),
    metrics_updated_at: { date: { start: syncedAt } },
  };
}

const run = promisify(execFile);
const ffprobe: Probe = async (url) => {
  try {
    const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', url], { timeout: 90_000 });
    const s = Number.parseFloat(stdout.trim());
    return Number.isFinite(s) ? Math.round(s * 10) / 10 : null;
  } catch {
    return null;
  }
};

export function createIgSync(o: IgSyncOptions) {
  const doFetch: IgFetch = o.fetchFn ?? ((url) => fetch(url));
  const probe = o.probe ?? ffprobe;
  const now = o.now ?? (() => new Date());
  const hide = (s: string) => (o.token ? s.split(o.token).join('***') : s);
  let status: SyncStatus = { state: 'idle', total: 0, done: 0, created: 0, updated: 0, failed: 0 };

  async function get(pathOrUrl: string, params: Record<string, string> = {}): Promise<{ ok: boolean; status: number; body: Json }> {
    const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${IG}${pathOrUrl}?${new URLSearchParams({ ...params, access_token: o.token })}`;
    const res = await doFetch(url);
    return { ok: res.ok, status: res.status, body: ((await res.json().catch(() => ({}))) as Json) ?? {} };
  }
  const igError = (what: string, r: { status: number; body: Json }) =>
    new Error(hide(`Instagram ${what} failed (${r.status}): ${String(r.body.error?.message ?? 'no message').slice(0, 200)}`));

  async function listMedia(): Promise<Media[]> {
    const me = await get('/me', { fields: 'id' });
    if (!me.ok) throw igError('login', me);
    let page = await get(`/${me.body.id as string}/media`, {
      fields: 'id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count,media_url',
      limit: '50',
    });
    const out: Media[] = [];
    for (;;) {
      if (!page.ok) throw igError('post list', page);
      out.push(...((page.body.data as Media[] | undefined) ?? []));
      const next = page.body.paging?.next as string | undefined;
      if (!next) return out;
      page = await get(next);
    }
  }

  /** Reels get the reel metrics; when Instagram refuses them (old posts), the basic set. Empty when both fail. */
  async function insights(m: Media): Promise<Record<string, number>> {
    const reel = m.media_product_type === 'REELS';
    let r = await get(`/${m.id}/insights`, { metric: reel ? REEL_METRICS : BASIC_METRICS });
    if (!r.ok && reel) r = await get(`/${m.id}/insights`, { metric: BASIC_METRICS });
    return r.ok ? metricMap(r.body) : {};
  }

  async function runSync(): Promise<void> {
    const media = await listMedia();
    const known = await o.notion.sourceIndex();
    const syncedAt = now().toISOString().replace(/\.\d{3}Z$/, '+00:00');
    status = { ...status, total: media.length };
    let next = 0;
    const worker = async () => {
      while (next < media.length) {
        const m = media[next++]!;
        try {
          const props = sourceProperties(m, await insights(m), syncedAt);
          const row = known.get(m.id);
          if (m.media_type === 'VIDEO' && !row?.hasDuration && m.media_url) {
            const s = await probe(m.media_url);
            if (s !== null) props.duration_s = { number: s };
          }
          await o.notion.saveSource(row?.pageId ?? null, props);
          status = { ...status, created: status.created + (row ? 0 : 1), updated: status.updated + (row ? 1 : 0) };
        } catch {
          status = { ...status, failed: status.failed + 1 };
        }
        status = { ...status, done: status.done + 1 };
      }
    };
    await Promise.all(Array.from({ length: Math.min(WORKERS, media.length) }, worker));
  }

  return {
    status: (): SyncStatus => ({ ...status }),
    /** Starts a sync unless one is running; returns the status either way. */
    start(): SyncStatus {
      if (status.state === 'running') return { ...status };
      status = { state: 'running', total: 0, done: 0, created: 0, updated: 0, failed: 0, startedAt: now().toISOString() };
      void runSync().then(
        () => {
          status = { ...status, state: 'done', finishedAt: now().toISOString() };
        },
        (e: unknown) => {
          status = { ...status, state: 'error', finishedAt: now().toISOString(), error: hide(e instanceof Error ? e.message : String(e)) };
        },
      );
      return { ...status };
    },
  };
}

export type IgSync = ReturnType<typeof createIgSync>;
