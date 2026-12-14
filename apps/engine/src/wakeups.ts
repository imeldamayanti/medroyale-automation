import { readFile, rename, writeFile } from 'node:fs/promises';
import type { Video } from '@mr/contracts';

/**
 * Wake-ups for the cloud poster. Instagram's API cannot schedule a post, so something must run at the post time. Instead of
 * a cron that checks every few minutes, this books ONE timed call per post time with Upstash QStash: at that moment QStash
 * calls GitHub's `workflow_dispatch`, and the poster workflow runs one pass (which posts every armed video that is due).
 *
 * The Mac keeps the bookings in step with the videos: arm → booked, re-scheduled → moved, disarmed or posted → cancelled.
 * A wake-up that fires for nothing is harmless: the pass finds nothing due and stops.
 */

/** Booked wake-ups: post time (ISO, UTC) → QStash message id. */
export type WakeState = Record<string, string>;

const DONE = new Set(['posting', 'posted', 'measured']);

/** The post times that need a wake-up: armed, approved, not posted, not too late to post. */
function wantedTimes(videos: Video[], now: Date, maxLateMs: number): string[] {
  const times = new Set<string>();
  for (const v of videos) {
    if (!v.autoPost || !v.scheduleApprovedBy || v.igMediaId || DONE.has(v.status)) continue;
    const at = Date.parse(v.postAtUk);
    if (Number.isNaN(at) || now.getTime() - at > maxLateMs) continue;
    times.add(new Date(at).toISOString());
  }
  return [...times].sort();
}

export async function syncWakeups(o: {
  videos: Video[];
  now: Date;
  maxLateMs: number;
  state: WakeState;
  /** Books a call at `at` (null = now). Returns its id. */
  schedule: (at: Date | null) => Promise<string>;
  cancel: (id: string) => Promise<void>;
}): Promise<{ state: WakeState; added: string[]; cancelled: string[]; errors: string[] }> {
  const wanted = new Set(wantedTimes(o.videos, o.now, o.maxLateMs));
  const state: WakeState = {};
  const out = { added: [] as string[], cancelled: [] as string[], errors: [] as string[] };

  for (const [at, id] of Object.entries(o.state)) {
    if (wanted.has(at)) {
      state[at] = id;
      continue;
    }
    // Not wanted any more. One still to come is cancelled; one already past has fired and is simply forgotten.
    if (Date.parse(at) > o.now.getTime()) {
      await o.cancel(id).catch((e: unknown) => out.errors.push(`${at}: ${e instanceof Error ? e.message : e}`));
      out.cancelled.push(at);
    }
  }
  for (const at of wanted) {
    if (state[at]) continue;
    const when = new Date(at);
    try {
      state[at] = await o.schedule(when.getTime() > o.now.getTime() ? when : null);
      out.added.push(at);
    } catch (e) {
      // Left unbooked: the next sync tries again.
      out.errors.push(`${at}: ${e instanceof Error ? e.message : e}`);
    }
  }
  return { state, ...out };
}

/** The call QStash makes: GitHub's "run this workflow" endpoint, with a token that may only run Actions in this repo. */
export function dispatchTarget(o: { repo: string; workflow: string; ref: string; token: string }) {
  return {
    url: `https://api.github.com/repos/${o.repo}/actions/workflows/${o.workflow}/dispatches`,
    forward: { Authorization: `Bearer ${o.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: o.ref }),
  };
}

export type QStash = {
  publish(m: { url: string; forward: Record<string, string>; body: string; at: Date | null }): Promise<string>;
  cancel(id: string): Promise<void>;
};

export function createQStash(d: { token: string; baseUrl?: string; fetch?: (url: string, init?: RequestInit) => Promise<Response> }): QStash {
  const base = (d.baseUrl || 'https://qstash.upstash.io').replace(/\/+$/, '');
  const f = d.fetch ?? fetch;
  const fail = async (what: string, res: Response) => {
    const text = (await res.text().catch(() => '')).split(d.token).join('[token]').slice(0, 200);
    return new Error(`QStash ${what} answered ${res.status}${text ? `: ${text}` : ''}`);
  };
  return {
    async publish(m) {
      const headers: Record<string, string> = { Authorization: `Bearer ${d.token}`, 'Content-Type': 'application/json' };
      if (m.at) headers['Upstash-Not-Before'] = String(Math.floor(m.at.getTime() / 1000));
      for (const [k, v] of Object.entries(m.forward)) headers[`Upstash-Forward-${k}`] = v;
      const res = await f(`${base}/v2/publish/${m.url}`, { method: 'POST', headers, body: m.body });
      if (!res.ok) throw await fail('publish', res);
      const id = ((await res.json()) as { messageId?: string }).messageId;
      if (!id) throw new Error('QStash publish gave no messageId');
      return id;
    },
    async cancel(id) {
      const res = await f(`${base}/v2/messages/${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${d.token}` } });
      // 404: already delivered or gone, which is what cancelling wants.
      if (!res.ok && res.status !== 404) throw await fail('cancel', res);
    },
  };
}

/** The Mac's side: keeps the bookings in a small JSON file and runs one sync at a time (two at once could book twice). */
export function createWaker(d: {
  file: string;
  qstash: QStash;
  target: ReturnType<typeof dispatchTarget>;
  maxLateMs: number;
  videos: () => Promise<Video[]>;
  log?: (m: string) => void;
}) {
  const log = d.log ?? ((m: string) => console.log(m));
  let chain: Promise<unknown> = Promise.resolve();
  let booked: WakeState = {};
  let lastError: string | null = null;

  const load = async (): Promise<WakeState> => {
    try {
      return JSON.parse(await readFile(d.file, 'utf8')) as WakeState;
    } catch {
      return {};
    }
  };
  const save = async (s: WakeState) => {
    await writeFile(`${d.file}.tmp`, JSON.stringify(s, null, 2));
    await rename(`${d.file}.tmp`, d.file);
  };

  const run = async (now: Date) => {
    const out = await syncWakeups({
      videos: await d.videos(),
      now,
      maxLateMs: d.maxLateMs,
      state: await load(),
      schedule: (at) => d.qstash.publish({ ...d.target, at }),
      cancel: (id) => d.qstash.cancel(id),
    });
    await save(out.state);
    booked = out.state;
    lastError = out.errors[0] ?? null;
    if (out.added.length) log(`poster wake-ups booked: ${out.added.join(', ')}`);
    if (out.cancelled.length) log(`poster wake-ups cancelled: ${out.cancelled.join(', ')}`);
    for (const e of out.errors) log(`poster wake-up failed: ${e}`);
    return out;
  };

  return {
    sync(now = new Date()) {
      const next = chain.then(() => run(now));
      chain = next.catch(() => undefined);
      return next;
    },
    status: () => ({ booked: Object.keys(booked).sort(), lastError }),
  };
}
