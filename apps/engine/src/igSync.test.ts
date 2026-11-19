import { describe, expect, it, vi } from 'vitest';
import { createIgSync, metricMap, sourceProperties, type IgFetch } from './igSync';

const TOKEN = 'secret-token-123';
const reply = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body });
const until = async (check: () => boolean) => {
  for (let i = 0; i < 100 && !check(); i++) await new Promise((r) => setTimeout(r, 1));
};

function fakeInstagram(over: Partial<Record<string, ReturnType<typeof reply>>> = {}): IgFetch {
  return async (url) => {
    const u = new URL(url);
    const key = u.pathname.replace('/v21.0', '');
    if (over[key]) return over[key]!;
    if (key === '/me') return reply({ id: '17841' });
    if (key === '/17841/media' && !u.searchParams.get('after')) {
      return reply({
        data: [{ id: 'm1', caption: 'Old reel', media_type: 'VIDEO', media_product_type: 'REELS', permalink: 'https://www.instagram.com/reel/AAA/', timestamp: '2026-11-01T18:00:00+0000', media_url: 'https://cdn/m1.mp4' }],
        paging: { next: `https://graph.instagram.com/v21.0/17841/media?after=x&access_token=${TOKEN}` },
      });
    }
    if (key === '/17841/media') {
      return reply({ data: [{ id: 'm2', caption: 'New  reel\nhere', media_type: 'VIDEO', media_product_type: 'REELS', permalink: 'https://www.instagram.com/reel/BBB/', timestamp: '2026-11-17T18:00:00+0000', media_url: 'https://cdn/m2.mp4' }] });
    }
    if (key.endsWith('/insights')) {
      return reply({ data: [{ name: 'views', values: [{ value: 1200 }] }, { name: 'reels_skip_rate', total_value: { value: 40.5 } }, { name: 'ig_reels_avg_watch_time', values: [{ value: 6543 }] }] });
    }
    return reply({ error: { message: 'unknown' } }, 404);
  };
}

describe('metricMap', () => {
  it('reads both value shapes Instagram sends', () => {
    expect(metricMap({ data: [{ name: 'views', values: [{ value: 5 }] }, { name: 'shares', total_value: { value: 2 } }, { name: 'x', values: [] }] })).toEqual({ views: 5, shares: 2 });
  });
});

describe('sourceProperties', () => {
  it('writes the IG Sources fields like sync_sources.py', () => {
    const p = sourceProperties({ id: 'm1', caption: 'A  b\nc', timestamp: '2026-11-01T18:00:00+0000', media_product_type: 'REELS', like_count: 9 }, { views: 10, ig_reels_avg_watch_time: 6543 }, '2026-11-18T10:00:00+00:00');
    expect(p.name.title[0].text.content).toBe('A b c');
    expect(p.published_at).toEqual({ date: { start: '2026-11-01T18:00:00+00:00' } });
    expect(p.views).toEqual({ number: 10 });
    expect(p.avg_watch_time_s).toEqual({ number: 6.54 });
    expect(p.likes).toEqual({ number: 9 });
    expect(p.shares).toEqual({ number: null });
    expect(p.metrics_updated_at).toEqual({ date: { start: '2026-11-18T10:00:00+00:00' } });
  });
});

describe('createIgSync', () => {
  it('updates known reels, adds new ones across pages, and measures only missing durations', async () => {
    const saveSource = vi.fn(async () => {});
    const probe = vi.fn(async () => 31.2);
    const sync = createIgSync({
      token: TOKEN,
      notion: { sourceIndex: async () => new Map([['m1', { pageId: 'p1', hasDuration: true }]]), saveSource },
      fetchFn: fakeInstagram(),
      probe,
      now: () => new Date('2026-11-18T10:00:00.000Z'),
    });
    expect(sync.start().state).toBe('running');
    await until(() => sync.status().state !== 'running');
    expect(sync.status()).toMatchObject({ state: 'done', total: 2, done: 2, created: 1, updated: 1, failed: 0 });
    expect(saveSource).toHaveBeenCalledWith('p1', expect.objectContaining({ views: { number: 1200 }, skip_rate: { number: 40.5 } }));
    expect(saveSource).toHaveBeenCalledWith(null, expect.objectContaining({ duration_s: { number: 31.2 } }));
    expect(probe).toHaveBeenCalledTimes(1);
    expect(probe).toHaveBeenCalledWith('https://cdn/m2.mp4');
  });

  it('counts a failed row and keeps going', async () => {
    const saveSource = vi.fn().mockRejectedValueOnce(new Error('Notion 500')).mockResolvedValue(undefined);
    const sync = createIgSync({ token: TOKEN, notion: { sourceIndex: async () => new Map(), saveSource }, fetchFn: fakeInstagram(), probe: async () => null });
    sync.start();
    await until(() => sync.status().state !== 'running');
    expect(sync.status()).toMatchObject({ state: 'done', done: 2, failed: 1, created: 1 });
  });

  it('reports a login failure without the token', async () => {
    const sync = createIgSync({
      token: TOKEN,
      notion: { sourceIndex: async () => new Map(), saveSource: async () => {} },
      fetchFn: fakeInstagram({ '/me': reply({ error: { message: `Invalid OAuth access token ${TOKEN}` } }, 400) }),
    });
    sync.start();
    await until(() => sync.status().state !== 'running');
    const s = sync.status();
    expect(s.state).toBe('error');
    expect(s.error).toContain('Instagram login failed (400)');
    expect(s.error).not.toContain(TOKEN);
  });

  it('does not start a second sync while one runs', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const fetchFn: IgFetch = async (url) => {
      await gate;
      return fakeInstagram()(url);
    };
    const sync = createIgSync({ token: TOKEN, notion: { sourceIndex: async () => new Map(), saveSource: async () => {} }, fetchFn, probe: async () => null });
    const first = sync.start();
    const second = sync.start();
    expect(second.startedAt).toBe(first.startedAt);
    release();
    await until(() => sync.status().state !== 'running');
    expect(sync.status().total).toBe(2);
  });
});
