import type { Video } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { armWeek, ukDate, ukWeek } from './autoPost';
import type { StoredVideo, VideoStore } from './store';

const NOW = new Date('2026-11-19T14:00:00.000Z'); // Thursday 19 Nov, UK week Mon 16 to Sun 22
const H3 = 3 * 3600_000;

const video = (id: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt: '2026-11-17T10:00:00.000Z', createdBy: 'imelda', episode: id, styleId: 'blue', status: 'ready',
  hookText: 'Hook.', hookSource: 'manual', caption: '', postAtUk: '2026-11-19T18:00:00.000Z', trialStrategy: 'MANUAL',
  finalDriveId: 'd', scheduleApprovedBy: 'imelda', ...over,
});

function memoryStore(...videos: Video[]): VideoStore & { all: () => Video[] } {
  const rows = new Map<string, StoredVideo>(videos.map((v) => [v.videoId, { video: v, hooks: [] }]));
  return {
    list: async () => [...rows.values()],
    get: async (id) => rows.get(id) ?? null,
    put: async (s) => (rows.set(s.video.videoId, s), s),
    all: () => [...rows.values()].map((r) => r.video),
  };
}

describe('UK dates', () => {
  it('reads the UK calendar day, in winter and in summer time', () => {
    expect(ukDate('2026-11-22T23:30:00.000Z')).toBe('2026-11-22'); // GMT: same day
    expect(ukDate('2026-07-05T23:30:00.000Z')).toBe('2026-07-06'); // BST: already Monday
  });
  it('knows the Monday to Sunday week of a day', () => {
    expect(ukWeek(NOW)).toEqual({ start: '2026-11-16', end: '2026-11-22' });
    expect(ukWeek(new Date('2026-11-22T20:00:00.000Z'))).toEqual({ start: '2026-11-16', end: '2026-11-22' }); // Sunday
    expect(ukWeek(new Date('2026-11-23T00:30:00.000Z'))).toEqual({ start: '2026-11-23', end: '2026-11-29' }); // Monday
  });
});

describe('armWeek', () => {
  it('arms the approved videos of this week that are still to be posted, and nothing else', async () => {
    const store = memoryStore(
      video('due', { postAtUk: '2026-11-19T18:00:00.000Z' }),
      video('weekend', { postAtUk: '2026-11-22T18:00:00.000Z', status: 'scheduled' }),
      video('next-week', { postAtUk: '2026-11-24T18:00:00.000Z' }),
      video('late', { postAtUk: '2026-11-17T18:00:00.000Z' }),
      video('unapproved', { scheduleApprovedBy: undefined, status: 'schedule_pending' }),
      video('posted', { status: 'posted', igMediaId: '1' }),
    );
    const out = await armWeek({ store, now: NOW, maxLateMs: H3, on: true });
    expect(out).toEqual({ changed: ['due', 'weekend'], skippedLate: ['late'] });
    const by = Object.fromEntries(store.all().map((v) => [v.videoId, v.autoPost]));
    expect(by).toEqual({ due: true, weekend: true, 'next-week': undefined, late: undefined, unapproved: undefined, posted: undefined });
  });

  it('switching it off disarms the week, but leaves a posted video alone', async () => {
    const store = memoryStore(
      video('due', { autoPost: true }),
      video('posted', { status: 'posted', igMediaId: '1', autoPost: true }),
    );
    const out = await armWeek({ store, now: NOW, maxLateMs: H3, on: false });
    expect(out.changed).toEqual(['due']);
    expect(store.all().find((v) => v.videoId === 'due')!.autoPost).toBe(false);
    expect(store.all().find((v) => v.videoId === 'posted')!.autoPost).toBe(true);
  });

  it('does not write a video that is already in the state asked for', async () => {
    const store = memoryStore(video('due', { autoPost: true }));
    expect((await armWeek({ store, now: NOW, maxLateMs: H3, on: true })).changed).toEqual([]);
  });
});
