import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_PLAN_DATA } from '../features/plan/sample';
import type { PlanRow } from '../features/plan/types';
import { httpPlanSource } from './planApi';

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

afterEach(() => vi.unstubAllGlobals());

describe('httpPlanSource.load', () => {
  it('returns the live Notion data when the engine answers', async () => {
    const live = { reels: [], assignments: [], syncedAt: '2026-11-16T08:00:00.000+00:00' };
    vi.stubGlobal('fetch', vi.fn(async () => reply(200, live)));
    expect(await httpPlanSource.load()).toEqual({ data: live, live: true, note: null });
  });

  it('falls back to the sample data and says why when Notion is not connected', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(503, { error: 'Notion is not connected. Put NOTION_TOKEN in web-editor/.env and restart the engine.' })));
    const out = await httpPlanSource.load();
    expect(out.live).toBe(false);
    expect(out.data).toBe(SAMPLE_PLAN_DATA);
    expect(out.note).toContain('NOTION_TOKEN');
  });

  it('asks the engine whether Notion is connected first, so a missing token is not a failed request', async () => {
    const f = vi.fn(async () => reply(200, { configured: false }));
    vi.stubGlobal('fetch', f);
    const out = await httpPlanSource.load();
    expect(out.live).toBe(false);
    expect(out.note).toContain('NOTION_TOKEN');
    expect(f).toHaveBeenCalledTimes(1);
    expect((f.mock.calls[0] as unknown as [string])[0]).toBe('/api/notion/status');
  });

  it('tells you to restart an engine that predates the Notion routes', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(404, { error: 'Not found' })));
    const out = await httpPlanSource.load();
    expect(out.live).toBe(false);
    expect(out.note).toMatch(/restart/i);
  });

  it('falls back to the sample data when the engine is not running', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    const out = await httpPlanSource.load();
    expect(out).toMatchObject({ live: false, data: SAMPLE_PLAN_DATA });
    expect(out.note).toMatch(/engine/i);
  });
});

const row: PlanRow = {
  rank: 1, title: 'Reel — 20K (30w)', type: 'Full', weekStart: '2026-11-16', post: '2026-11-17T18:00:00.000Z',
  hook: 'F3 vs F3. Round of 16, no mercy.', hookChoices: 'a', whyPicked: 'b', rebuildActions: ['New hook'],
};

describe('httpPlanSource.write', () => {
  it('posts the rows and returns what Notion did with each', async () => {
    const f = vi.fn(async () => reply(200, { results: [{ rank: 1, action: 'created', pageId: 'p1' }] }));
    vi.stubGlobal('fetch', f);
    expect(await httpPlanSource.write([row])).toEqual([{ rank: 1, action: 'created', pageId: 'p1' }]);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/notion/plan');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ rows: [row] });
  });

  it("throws the engine's message when the write fails", async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(500, { error: 'Notion 401: API token is invalid.' })));
    await expect(httpPlanSource.write([row])).rejects.toThrow('Notion 401: API token is invalid.');
  });
});
