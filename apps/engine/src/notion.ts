import { z } from 'zod';

/**
 * Notion access for the Weekly plan screen. The token lives only here (engine env), never in the browser.
 * Reads `IG Sources` (reel metrics) and `Assignments (1)` (plan rows); writes only `Change` rows.
 * Temporary: the plan retires Notion for a Google Sheet, so the web app talks to a small port, not to Notion.
 */
const API = 'https://api.notion.com/v1';
const VERSION = '2022-06-28';

export type SourceReel = {
  /** ig_media_id */
  id: string;
  /** The code in the Instagram link (/reel/<code>/), '' when there is no link. */
  code: string;
  name: string;
  caption: string;
  permalink: string;
  publishedAt: string;
  metricsUpdatedAt: string;
  views: number;
  reach: number;
  avgWatchTimeS: number | null;
  /** Share of plays skipped in the first 3 s (%). 3 s retention = 100 - skipRate. */
  skipRate: number | null;
  shares: number;
  saved: number;
  durationS: number | null;
};

export type Assignment = {
  id: string;
  title: string;
  phase: string | null;
  type: string | null;
  rank: number | null;
  weekStart: string | null;
  post: string | null;
  hook: string;
  hookChoices: string;
  whyPicked: string;
  postedUrl: string;
  note: string;
  /** Instagram codes found in Source, Posted URL and Note, used to match a plan row to its reel. */
  sourceCodes: string[];
};

export const PlanRowSchema = z.object({
  rank: z.number().int().min(1).max(8),
  title: z.string().min(1).max(300),
  type: z.enum(['Full', 'Clip']),
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  post: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/),
  hook: z.string().min(1).max(300),
  hookChoices: z.string().max(4000),
  whyPicked: z.string().max(4000),
  rebuildActions: z.array(z.enum(['New hook', 'Replace first 3-5s', 'New audio', 'Change meme', 'Change style'])).max(5),
});
export const PlanRowsSchema = z.array(PlanRowSchema).min(1).max(8);
export type PlanRow = z.infer<typeof PlanRowSchema>;

export type PlanResult = { rank: number; action: 'created' | 'updated' | 'skipped'; pageId: string; reason?: string };

type Reply = { ok: boolean; status: number; headers: { get(name: string): string | null }; json(): Promise<unknown> };
export type NotionFetch = (url: string, init: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<Reply>;

export type NotionOptions = {
  token: string;
  sourcesDb: string;
  assignmentsDb: string;
  fetchFn?: NotionFetch;
  sleep?: (ms: number) => Promise<void>;
};

// Notion's page JSON is loosely typed; the helpers below read it defensively.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Props = Record<string, any>;

const plain = (p: Props | undefined, key: 'title' | 'rich_text'): string => ((p?.[key] as { plain_text?: string }[] | undefined) ?? []).map((t) => t.plain_text ?? '').join('');
const num = (p: Props | undefined): number | null => (typeof p?.number === 'number' ? p.number : null);
const dateStart = (p: Props | undefined): string => (p?.date?.start as string | undefined) ?? '';
const sel = (p: Props | undefined): string | null => (p?.select?.name as string | undefined) ?? null;

const CODE = /instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/g;
const codesIn = (s: string): string[] => [...s.matchAll(CODE)].map((m) => m[1]!);

function mapReel(page: { id: string; properties: Props }): SourceReel {
  const p = page.properties;
  const permalink = (p.permalink?.url as string | null | undefined) ?? '';
  return {
    id: plain(p.ig_media_id, 'rich_text') || page.id,
    code: codesIn(permalink)[0] ?? '',
    name: plain(p.name, 'title'),
    caption: plain(p.caption, 'rich_text'),
    permalink,
    publishedAt: dateStart(p.published_at),
    metricsUpdatedAt: dateStart(p.metrics_updated_at),
    views: num(p.views) ?? 0,
    reach: num(p.reach) ?? 0,
    avgWatchTimeS: num(p.avg_watch_time_s),
    skipRate: num(p.skip_rate),
    shares: num(p.shares) ?? 0,
    saved: num(p.saved) ?? 0,
    durationS: num(p.duration_s),
  };
}

function mapAssignment(page: { id: string; properties: Props }): Assignment {
  const p = page.properties;
  const postedUrl = (p['Posted URL']?.url as string | null | undefined) ?? '';
  const note = plain(p.Note, 'rich_text');
  const files = (p.Source?.files as { name?: string; type?: string; external?: { url?: string } }[] | undefined) ?? [];
  // Cover images are signed file URLs; only names and external links can carry an Instagram code.
  const fileText = files.map((f) => `${f.name ?? ''} ${f.type === 'external' ? (f.external?.url ?? '') : ''}`).join(' ');
  return {
    id: page.id,
    title: plain(p['Original Post.'], 'title'),
    phase: sel(p.Phase),
    type: sel(p.Type),
    rank: num(p.Rank),
    weekStart: dateStart(p['Week Start']) || null,
    post: dateStart(p.Post) || null,
    hook: plain(p['Hook to Change'], 'rich_text'),
    hookChoices: plain(p['Hook Choices'], 'rich_text'),
    whyPicked: plain(p['Why picked'], 'rich_text'),
    postedUrl,
    note,
    sourceCodes: [...new Set([...codesIn(fileText), ...codesIn(postedUrl), ...codesIn(note)])],
  };
}

/** Notion rich text takes at most 2000 characters per piece. */
const rich = (s: string) => {
  const parts: { text: { content: string } }[] = [];
  for (let i = 0; i < s.length; i += 2000) parts.push({ text: { content: s.slice(i, i + 2000) } });
  return { rich_text: parts };
};

function rowProperties(r: PlanRow): Props {
  return {
    'Original Post.': { title: [{ text: { content: r.title } }] },
    Type: { select: { name: r.type } },
    Phase: { select: { name: 'Change' } },
    Rank: { number: r.rank },
    'Week Start': { date: { start: r.weekStart } },
    Post: { date: { start: r.post } },
    'Hook to Change': rich(r.hook),
    'Hook Choices': rich(r.hookChoices),
    'Why picked': rich(r.whyPicked),
    'Rebuild Actions': { multi_select: r.rebuildActions.map((name) => ({ name })) },
  };
}

export function createNotion(o: NotionOptions) {
  const doFetch: NotionFetch = o.fetchFn ?? ((url, init) => fetch(url, init));
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  async function request(path: string, method: string, body?: unknown): Promise<Props> {
    for (let attempt = 0; ; attempt++) {
      const res = await doFetch(`${API}${path}`, {
        method,
        headers: { Authorization: `Bearer ${o.token}`, 'Notion-Version': VERSION, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (res.status === 429 && attempt === 0) {
        await sleep(Math.min(Number(res.headers.get('retry-after')) || 1, 5) * 1000);
        continue;
      }
      const json = (await res.json().catch(() => ({}))) as Props;
      if (!res.ok) throw new Error(`Notion ${res.status}: ${typeof json.message === 'string' ? json.message : 'request failed'}`);
      return json;
    }
  }

  async function queryAll(db: string, extra: Props = {}): Promise<{ id: string; properties: Props }[]> {
    const out: { id: string; properties: Props }[] = [];
    let cursor: string | undefined;
    do {
      const page = await request(`/databases/${db}/query`, 'POST', { page_size: 100, ...extra, ...(cursor ? { start_cursor: cursor } : {}) });
      out.push(...((page.results as { id: string; properties: Props }[]) ?? []));
      cursor = page.has_more ? (page.next_cursor as string | undefined) : undefined;
    } while (cursor);
    return out;
  }

  return {
    async listReels(): Promise<SourceReel[]> {
      return (await queryAll(o.sourcesDb)).map(mapReel);
    },
    async listAssignments(): Promise<Assignment[]> {
      return (await queryAll(o.assignmentsDb)).map(mapAssignment);
    },
    /** IG Sources rows by ig_media_id, so a sync updates a reel's row instead of adding a second one. */
    async sourceIndex(): Promise<Map<string, { pageId: string; hasDuration: boolean }>> {
      const out = new Map<string, { pageId: string; hasDuration: boolean }>();
      for (const page of await queryAll(o.sourcesDb)) {
        const id = plain(page.properties.ig_media_id, 'rich_text');
        if (id) out.set(id, { pageId: page.id, hasDuration: num(page.properties.duration_s) !== null });
      }
      return out;
    },
    /** Writes one IG Sources row: updates pageId, or adds a new row when pageId is null. */
    async saveSource(pageId: string | null, properties: Props): Promise<void> {
      if (pageId) await request(`/pages/${pageId}`, 'PATCH', { properties });
      else await request('/pages', 'POST', { parent: { database_id: o.sourcesDb }, properties });
    },
    /** One row per Week Start + Rank: free → create, an existing Change row → update, any other phase → leave alone. */
    async writePlan(rows: PlanRow[]): Promise<PlanResult[]> {
      const out: PlanResult[] = [];
      for (const r of rows) {
        const existing = await queryAll(o.assignmentsDb, {
          page_size: 5,
          filter: { and: [{ property: 'Week Start', date: { equals: r.weekStart } }, { property: 'Rank', number: { equals: r.rank } }] },
        });
        const mine = existing.find((e) => sel(e.properties.Phase) === 'Change');
        const other = existing[0];
        if (mine) {
          await request(`/pages/${mine.id}`, 'PATCH', { properties: rowProperties(r) });
          out.push({ rank: r.rank, action: 'updated', pageId: mine.id });
        } else if (other) {
          out.push({ rank: r.rank, action: 'skipped', pageId: other.id, reason: `Row is ${sel(other.properties.Phase) ?? 'in an unknown phase'}, so it was left alone` });
        } else {
          const made = await request('/pages', 'POST', { parent: { database_id: o.assignmentsDb }, properties: rowProperties(r) });
          out.push({ rank: r.rank, action: 'created', pageId: String(made.id) });
        }
      }
      return out;
    },
  };
}

export type NotionClient = ReturnType<typeof createNotion>;

export type PlanData = { reels: SourceReel[]; assignments: Assignment[]; /** Newest metrics_updated_at among the reels, '' when none. */ syncedAt: string };

/** Everything the Weekly plan screen needs in one call. */
export async function loadPlanData(n: NotionClient): Promise<PlanData> {
  const reels = await n.listReels();
  const assignments = await n.listAssignments();
  const syncedAt = reels.reduce((max, r) => (r.metricsUpdatedAt > max ? r.metricsUpdatedAt : max), '');
  return { reels, assignments, syncedAt };
}
