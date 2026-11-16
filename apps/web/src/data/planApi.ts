import { SAMPLE_PLAN_DATA } from '../features/plan/sample';
import type { PlanData, PlanResult, PlanRow } from '../features/plan/types';

/** Where the Weekly plan screen gets its reels and writes its rows. Notion is temporary; the screen only knows this port. */
export type PlanLoad = { data: PlanData; /** true = read from Notion just now */ live: boolean; /** Why it is sample data, when it is. */ note: string | null };

export type PlanSource = {
  load(): Promise<PlanLoad>;
  write(rows: PlanRow[]): Promise<PlanResult[]>;
};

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
      const r = await fetch('/api/notion/plan-data');
      if (r.ok) return { data: (await r.json()) as PlanData, live: true, note: null };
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
};
