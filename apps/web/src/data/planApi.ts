import { SAMPLE_PLAN_DATA } from '../features/plan/sample';
import type { PlanData, PlanResult, PlanRow } from '../features/plan/types';

/** Where the Weekly plan screen gets its reels and writes its rows. Notion is temporary; the screen only knows this port. */
export type PlanLoad = { data: PlanData; /** true = read from Notion just now */ live: boolean; /** Why it is sample data, when it is. */ note: string | null };

/** "Refresh from Instagram" job on the engine. 'unavailable' = a token is missing, so the job cannot run. */
export type SyncStatus = {
  state: 'idle' | 'running' | 'done' | 'error' | 'unavailable';
  total: number;
  done: number;
  created: number;
  updated: number;
  failed: number;
  error?: string;
};

export type PlanSource = {
  load(): Promise<PlanLoad>;
  write(rows: PlanRow[]): Promise<PlanResult[]>;
  /** Starts copying the Instagram numbers into Notion (runs in the background). */
  sync?(): Promise<SyncStatus>;
  syncStatus?(): Promise<SyncStatus>;
};

const EMPTY_SYNC = { total: 0, done: 0, created: 0, updated: 0, failed: 0 };

async function errorText(r: Response, fallback: string): Promise<string> {
  try {
    const j = (await r.json()) as { error?: unknown };
    if (typeof j.error === 'string' && j.error) return j.error;
  } catch {
    /* not JSON */
  }
  return fallback;
}

/** The local engine (apps/engine, proxied at /api) holds the Notion token; without it the screen shows sample data. */
export const httpPlanSource: PlanSource = {
  async load() {
    try {
      // Ask first: a missing token is a normal state, not a failed request (no red error in the console).
      const s = await fetch('/api/notion/status');
      if (s.ok && ((await s.json()) as { configured?: boolean }).configured === false) {
        return { data: SAMPLE_PLAN_DATA, live: false, note: 'Notion is not connected. Put NOTION_TOKEN in web-editor/.env and restart the engine.' };
      }
      const r = await fetch('/api/notion/plan-data');
      if (r.ok) return { data: (await r.json()) as PlanData, live: true, note: null };
      if (r.status === 404) return { data: SAMPLE_PLAN_DATA, live: false, note: 'The engine that is running does not have the Notion routes yet. Restart it (pnpm dev).' };
      return { data: SAMPLE_PLAN_DATA, live: false, note: await errorText(r, `The engine answered ${r.status}.`) };
    } catch {
      return { data: SAMPLE_PLAN_DATA, live: false, note: 'The engine is not running (pnpm dev), so this is sample data.' };
    }
  },
  async write(rows) {
    const r = await fetch('/api/notion/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rows }) });
    if (!r.ok) throw new Error(await errorText(r, `Could not write to Notion (${r.status})`));
    return ((await r.json()) as { results: PlanResult[] }).results;
  },
  async sync() {
    const r = await fetch('/api/instagram/sync', { method: 'POST' });
    if (r.status === 404) throw new Error('The engine that is running does not have the refresh route yet. Restart it (pnpm dev).');
    if (!r.ok) throw new Error(await errorText(r, `Could not start the refresh (${r.status})`));
    return (await r.json()) as SyncStatus;
  },
  async syncStatus() {
    try {
      const r = await fetch('/api/instagram/sync');
      if (r.status === 404) return { state: 'unavailable', ...EMPTY_SYNC, error: 'Restart the engine (pnpm dev) to turn on Refresh.' };
      return r.ok ? ((await r.json()) as SyncStatus) : { state: 'unavailable', ...EMPTY_SYNC };
    } catch {
      return { state: 'unavailable', ...EMPTY_SYNC };
    }
  },
};
