import type { Video } from '@mr/contracts';
import { describe, expect, it, vi } from 'vitest';
import { createQStash, dispatchTarget, syncWakeups, type WakeState } from './wakeups';

const NOW = new Date('2026-11-19T14:00:00.000Z');
const H3 = 3 * 3600_000;

const video = (id: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt: '2026-11-17T10:00:00.000Z', createdBy: 'imelda', episode: id, styleId: 'blue', status: 'ready',
  hookText: 'Hook.', hookSource: 'manual', caption: '', postAtUk: '2026-11-19T18:00:00.000Z', trialStrategy: 'MANUAL',
  finalDriveId: 'd', scheduleApprovedBy: 'imelda', autoPost: true, ...over,
});

function fakes() {
  let n = 0;
  const schedule = vi.fn(async (_at: Date | null) => `msg-${++n}`);
  const cancel = vi.fn(async (_id: string) => undefined);
  return { schedule, cancel };
}

describe('syncWakeups', () => {
  it('books one wake-up per post time of the armed videos, and only for those', async () => {
    const f = fakes();
    const videos = [
      video('a', { postAtUk: '2026-11-19T18:00:00.000Z' }),
      video('b', { postAtUk: '2026-11-19T18:00:00.000Z' }), // same slot: one wake-up
      video('c', { postAtUk: '2026-11-20T18:30:00.000Z', status: 'scheduled' }), // MP4 not exported yet: it may be by then
      video('off', { autoPost: false, postAtUk: '2026-11-21T18:00:00.000Z' }),
      video('posted', { status: 'posted', igMediaId: '1', postAtUk: '2026-11-21T19:00:00.000Z' }),
      video('unapproved', { scheduleApprovedBy: undefined, postAtUk: '2026-11-21T20:00:00.000Z' }),
    ];
    const out = await syncWakeups({ videos, now: NOW, maxLateMs: H3, state: {}, ...f });
    expect(f.schedule.mock.calls.map(([at]) => at?.toISOString())).toEqual(['2026-11-19T18:00:00.000Z', '2026-11-20T18:30:00.000Z']);
    expect(out.state).toEqual({ '2026-11-19T18:00:00.000Z': 'msg-1', '2026-11-20T18:30:00.000Z': 'msg-2' });
    expect(f.cancel).not.toHaveBeenCalled();
  });

  it('does nothing when every wake-up is already booked', async () => {
    const f = fakes();
    const state: WakeState = { '2026-11-19T18:00:00.000Z': 'msg-old' };
    const out = await syncWakeups({ videos: [video('a')], now: NOW, maxLateMs: H3, state, ...f });
    expect(f.schedule).not.toHaveBeenCalled();
    expect(f.cancel).not.toHaveBeenCalled();
    expect(out.state).toEqual(state);
  });

  it('moves the wake-up when a video is re-scheduled, and cancels it when the week is disarmed', async () => {
    const f = fakes();
    const state: WakeState = { '2026-11-19T18:00:00.000Z': 'msg-old' };
    const moved = await syncWakeups({ videos: [video('a', { postAtUk: '2026-11-19T19:00:00.000Z' })], now: NOW, maxLateMs: H3, state, ...f });
    expect(f.cancel).toHaveBeenCalledWith('msg-old');
    expect(moved.state).toEqual({ '2026-11-19T19:00:00.000Z': 'msg-1' });

    const off = await syncWakeups({ videos: [video('a', { postAtUk: '2026-11-19T19:00:00.000Z', autoPost: false })], now: NOW, maxLateMs: H3, state: moved.state, ...f });
    expect(f.cancel).toHaveBeenLastCalledWith('msg-1');
    expect(off.state).toEqual({});
  });

  it('wakes the poster at once for an armed video a little past its time, but never for one too late to post', async () => {
    const f = fakes();
    const videos = [video('a', { postAtUk: '2026-11-19T12:30:00.000Z' }), video('late', { postAtUk: '2026-11-19T10:00:00.000Z' })];
    const out = await syncWakeups({ videos, now: NOW, maxLateMs: H3, state: {}, ...f });
    expect(f.schedule.mock.calls).toEqual([[null]]);
    expect(out.state).toEqual({ '2026-11-19T12:30:00.000Z': 'msg-1' });
  });

  it('forgets a wake-up that already fired without cancelling it', async () => {
    const f = fakes();
    const state: WakeState = { '2026-11-19T12:00:00.000Z': 'msg-fired' };
    const out = await syncWakeups({ videos: [video('a', { postAtUk: '2026-11-19T12:00:00.000Z', status: 'posted', igMediaId: '9' })], now: NOW, maxLateMs: H3, state, ...f });
    expect(f.cancel).not.toHaveBeenCalled();
    expect(out.state).toEqual({});
  });

  it('keeps going when one booking fails, and tries it again next time', async () => {
    const f = fakes();
    f.schedule.mockRejectedValueOnce(new Error('QStash answered 500'));
    const videos = [video('a'), video('b', { postAtUk: '2026-11-20T18:00:00.000Z' })];
    const out = await syncWakeups({ videos, now: NOW, maxLateMs: H3, state: {}, ...f });
    expect(out.state).toEqual({ '2026-11-20T18:00:00.000Z': 'msg-1' });
    expect(out.errors).toEqual(['2026-11-19T18:00:00.000Z: QStash answered 500']);
  });
});

describe('createQStash', () => {
  it('publishes a delayed call that QStash forwards to GitHub, and cancels it by id', async () => {
    const fetch = vi.fn(async (_url: string, init?: RequestInit) =>
      new Response(init?.method === 'POST' ? JSON.stringify({ messageId: 'msg_1' }) : null, { status: init?.method === 'POST' ? 201 : 200 }),
    );
    const q = createQStash({ token: 'qs-secret', baseUrl: 'https://qstash.example', fetch });
    const target = dispatchTarget({ repo: 'me/repo', workflow: 'ig-poster.yml', ref: 'main', token: 'gh-secret' });

    expect(await q.publish({ ...target, at: new Date('2026-11-19T18:00:00.000Z') })).toBe('msg_1');
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://qstash.example/v2/publish/https://api.github.com/repos/me/repo/actions/workflows/ig-poster.yml/dispatches');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"ref":"main"}');
    expect(init?.headers).toMatchObject({
      Authorization: 'Bearer qs-secret',
      'Upstash-Not-Before': String(Date.parse('2026-11-19T18:00:00.000Z') / 1000),
      'Upstash-Forward-Authorization': 'Bearer gh-secret',
      'Upstash-Forward-Accept': 'application/vnd.github+json',
    });

    await q.publish({ ...target, at: null });
    expect(fetch.mock.calls[1]![1]?.headers).not.toHaveProperty('Upstash-Not-Before');

    await q.cancel('msg_1');
    expect(fetch.mock.calls[2]).toEqual(['https://qstash.example/v2/messages/msg_1', expect.objectContaining({ method: 'DELETE' })]);
  });

  it('treats a message that is already gone as cancelled, and never puts a token in an error', async () => {
    const fetch = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'DELETE' ? new Response('not found', { status: 404 }) : new Response('{"error":"bad token qs-secret"}', { status: 401 }),
    );
    const q = createQStash({ token: 'qs-secret', baseUrl: 'https://qstash.example', fetch });
    await expect(q.cancel('gone')).resolves.toBeUndefined();
    const err = await q.publish({ ...dispatchTarget({ repo: 'me/repo', workflow: 'w.yml', ref: 'main', token: 'gh-secret' }), at: null }).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain('401');
    expect((err as Error).message).not.toContain('qs-secret');
  });
});
