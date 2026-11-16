import { describe, expect, it } from 'vitest';
import { createNotion, loadPlanData, PlanRowsSchema, type PlanRow } from './notion';

type Call = { url: string; method: string; headers: Record<string, string>; body: unknown };

/** A scripted fetch: each call takes the next reply. */
function fake(replies: { status?: number; body: unknown; headers?: Record<string, string> }[]) {
  const calls: Call[] = [];
  const fetchFn = async (url: string, init: { method?: string; headers?: Record<string, string>; body?: string }) => {
    calls.push({ url, method: init.method ?? 'GET', headers: init.headers ?? {}, body: init.body ? JSON.parse(init.body) : undefined });
    const r = replies.shift();
    if (!r) throw new Error(`unexpected call to ${url}`);
    const status = r.status ?? 200;
    return { ok: status < 400, status, headers: { get: (k: string) => r.headers?.[k.toLowerCase()] ?? null }, json: async () => r.body };
  };
  return { calls, fetchFn };
}

const txt = (s: string) => [{ plain_text: s }];
const reelPage = (id: string, over: Record<string, unknown> = {}) => ({
  id: `page-${id}`,
  properties: {
    name: { title: txt(`Reel ${id}`) },
    ig_media_id: { rich_text: txt(id) },
    permalink: { url: `https://www.instagram.com/reel/CODE${id}/` },
    caption: { rich_text: txt(`Caption ${id}`) },
    published_at: { date: { start: '2026-03-30T10:00:00.000+00:00' } },
    metrics_updated_at: { date: { start: '2026-11-09T06:02:00.000+00:00' } },
    views: { number: 21826 },
    reach: { number: 14936 },
    avg_watch_time_s: { number: 35.3 },
    skip_rate: { number: 32.2 },
    shares: { number: 45 },
    saved: { number: 57 },
    duration_s: { number: 72.8 },
    ...over,
  },
});

const opts = (fetchFn: ReturnType<typeof fake>['fetchFn']) => ({ token: 'secret_TOKEN', sourcesDb: 'src-db', assignmentsDb: 'asg-db', fetchFn, sleep: async () => {} });

describe('createNotion.listReels', () => {
  it('maps IG Sources rows and follows pagination', async () => {
    const f = fake([
      { body: { results: [reelPage('1')], has_more: true, next_cursor: 'c2' } },
      { body: { results: [reelPage('2', { skip_rate: { number: null }, duration_s: { number: null } })], has_more: false, next_cursor: null } },
    ]);
    const reels = await createNotion(opts(f.fetchFn)).listReels();
    expect(reels).toHaveLength(2);
    expect(reels[0]).toMatchObject({ id: '1', code: 'CODE1', name: 'Reel 1', caption: 'Caption 1', views: 21826, avgWatchTimeS: 35.3, skipRate: 32.2, durationS: 72.8, publishedAt: '2026-03-30T10:00:00.000+00:00' });
    expect(reels[1]).toMatchObject({ skipRate: null, durationS: null });
    expect(f.calls[1]!.body).toMatchObject({ start_cursor: 'c2' });
    expect(f.calls[0]!.url).toBe('https://api.notion.com/v1/databases/src-db/query');
  });

  it('sends the token and API version, and the token never appears in the result', async () => {
    const f = fake([{ body: { results: [reelPage('1')], has_more: false } }]);
    const reels = await createNotion(opts(f.fetchFn)).listReels();
    expect(f.calls[0]!.headers.Authorization).toBe('Bearer secret_TOKEN');
    expect(f.calls[0]!.headers['Notion-Version']).toBe('2022-06-28');
    expect(JSON.stringify(reels)).not.toContain('secret_TOKEN');
  });
});

describe('createNotion.listAssignments', () => {
  it('maps plan rows, keeping every place a source code can hide', async () => {
    const page = {
      id: 'a1',
      properties: {
        'Original Post.': { title: txt('16-Doctor Final [Dr Wood & Dr Prethi] — 17.3K (26w)') },
        Phase: { select: { name: 'Done' } },
        Type: { select: { name: 'Full' } },
        Rank: { number: 3 },
        'Week Start': { date: { start: '2026-11-09' } },
        Post: { date: { start: '2026-11-14T18:00:00.000+00:00' } },
        'Hook to Change': { rich_text: txt('The final. F1 vs F3 for £100.') },
        'Hook Choices': { rich_text: txt('a | b') },
        'Why picked': { rich_text: txt('Bagus') },
        'Posted URL': { url: 'https://www.instagram.com/reel/DePpMXBs2lO/' },
        Note: { rich_text: txt('') },
        Source: { files: [{ name: 'cover.jpg', type: 'file', file: { url: 'https://x/cover.jpg' } }, { name: 'https://www.instagram.com/reel/DYKp8VPM0zV/', type: 'external', external: { url: 'https://www.instagram.com/reel/DYKp8VPM0zV/' } }] },
      },
    };
    const f = fake([{ body: { results: [page], has_more: false } }]);
    const [a] = await createNotion(opts(f.fetchFn)).listAssignments();
    expect(a).toMatchObject({ id: 'a1', title: '16-Doctor Final [Dr Wood & Dr Prethi] — 17.3K (26w)', phase: 'Done', type: 'Full', rank: 3, weekStart: '2026-11-09', post: '2026-11-14T18:00:00.000+00:00', hook: 'The final. F1 vs F3 for £100.', hookChoices: 'a | b', postedUrl: 'https://www.instagram.com/reel/DePpMXBs2lO/' });
    expect(a!.sourceCodes).toContain('DYKp8VPM0zV');
    expect(a!.sourceCodes).toContain('DePpMXBs2lO');
  });
});

const row = (rank: number, over: Partial<PlanRow> = {}): PlanRow => ({
  rank,
  title: `Reel ${rank} — 20K (30w)`,
  type: 'Full',
  weekStart: '2026-11-16',
  post: '2026-11-17T18:00:00+00:00',
  hook: 'F3 vs F3. Round of 16, no mercy.',
  hookChoices: 'not tested, new (chosen) | F3 vs F3. Round of 16, no mercy.',
  whyPicked: 'Bagus (Works). views 21.8K',
  rebuildActions: ['New hook'],
  ...over,
});

describe('createNotion.writePlan', () => {
  it('creates a Change row when Week Start + Rank is free', async () => {
    const f = fake([{ body: { results: [], has_more: false } }, { body: { id: 'new1' } }]);
    const out = await createNotion(opts(f.fetchFn)).writePlan([row(1)]);
    expect(out).toEqual([{ rank: 1, action: 'created', pageId: 'new1' }]);
    const create = f.calls[1]!;
    expect(create.url).toBe('https://api.notion.com/v1/pages');
    expect(create.method).toBe('POST');
    expect(create.body).toMatchObject({ parent: { database_id: 'asg-db' } });
    const p = (create.body as { properties: Record<string, unknown> }).properties;
    expect(p.Phase).toEqual({ select: { name: 'Change' } });
    expect(p.Rank).toEqual({ number: 1 });
    expect(p.Type).toEqual({ select: { name: 'Full' } });
    expect(p['Week Start']).toEqual({ date: { start: '2026-11-16' } });
    expect(p.Post).toEqual({ date: { start: '2026-11-17T18:00:00+00:00' } });
    expect(p['Hook to Change']).toEqual({ rich_text: [{ text: { content: 'F3 vs F3. Round of 16, no mercy.' } }] });
    expect(p['Rebuild Actions']).toEqual({ multi_select: [{ name: 'New hook' }] });
    expect(f.calls[0]!.body).toMatchObject({ filter: { and: [{ property: 'Week Start', date: { equals: '2026-11-16' } }, { property: 'Rank', number: { equals: 1 } }] } });
  });

  it('updates an existing Change row instead of making a duplicate', async () => {
    const f = fake([{ body: { results: [{ id: 'old1', properties: { Phase: { select: { name: 'Change' } } } }], has_more: false } }, { body: { id: 'old1' } }]);
    const out = await createNotion(opts(f.fetchFn)).writePlan([row(1, { hook: 'New hook text.' })]);
    expect(out).toEqual([{ rank: 1, action: 'updated', pageId: 'old1' }]);
    expect(f.calls[1]!.url).toBe('https://api.notion.com/v1/pages/old1');
    expect(f.calls[1]!.method).toBe('PATCH');
  });

  it('never touches a row that is already Approved, Done or Upload IG', async () => {
    const f = fake([{ body: { results: [{ id: 'old2', properties: { Phase: { select: { name: 'Approved' } } } }], has_more: false } }]);
    const out = await createNotion(opts(f.fetchFn)).writePlan([row(2)]);
    expect(out).toEqual([{ rank: 2, action: 'skipped', pageId: 'old2', reason: 'Row is Approved, so it was left alone' }]);
    expect(f.calls).toHaveLength(1);
  });

  it('splits long text into 2000-character pieces', async () => {
    const f = fake([{ body: { results: [], has_more: false } }, { body: { id: 'n' } }]);
    await createNotion(opts(f.fetchFn)).writePlan([row(1, { whyPicked: 'x'.repeat(4500) })]);
    const why = ((f.calls[1]!.body as { properties: Record<string, { rich_text: { text: { content: string } }[] }> }).properties['Why picked']!).rich_text;
    expect(why.map((t) => t.text.content.length)).toEqual([2000, 2000, 500]);
  });
});

describe('createNotion errors and limits', () => {
  it('retries once after a 429 and then succeeds', async () => {
    const f = fake([{ status: 429, body: { message: 'rate limited' }, headers: { 'retry-after': '1' } }, { body: { results: [], has_more: false } }]);
    expect(await createNotion(opts(f.fetchFn)).listReels()).toEqual([]);
    expect(f.calls).toHaveLength(2);
  });

  it("surfaces Notion's message without the token", async () => {
    const f = fake([{ status: 401, body: { message: 'API token is invalid.' } }]);
    const err = await createNotion(opts(f.fetchFn)).listReels().catch((e: Error) => e);
    expect((err as Error).message).toBe('Notion 401: API token is invalid.');
    expect((err as Error).message).not.toContain('secret_TOKEN');
  });
});

describe('loadPlanData', () => {
  it('returns reels, plan rows and the newest metrics sync time', async () => {
    const f = fake([
      { body: { results: [reelPage('1'), reelPage('2', { metrics_updated_at: { date: { start: '2026-11-10T08:00:00.000+00:00' } } })], has_more: false } },
      { body: { results: [], has_more: false } },
    ]);
    const data = await loadPlanData(createNotion(opts(f.fetchFn)));
    expect(data.reels).toHaveLength(2);
    expect(data.assignments).toEqual([]);
    expect(data.syncedAt).toBe('2026-11-10T08:00:00.000+00:00');
  });
});

describe('PlanRowsSchema', () => {
  it('accepts up to 8 well-formed rows', () => {
    expect(PlanRowsSchema.safeParse([row(1), row(2)]).success).toBe(true);
  });
  it('rejects a bad week start, an empty hook or a rank outside 1-8', () => {
    expect(PlanRowsSchema.safeParse([row(1, { weekStart: '16 Nov' })]).success).toBe(false);
    expect(PlanRowsSchema.safeParse([row(1, { hook: '' })]).success).toBe(false);
    expect(PlanRowsSchema.safeParse([row(9)]).success).toBe(false);
  });
});
