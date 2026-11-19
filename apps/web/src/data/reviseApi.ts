import type { Edl } from '@mr/contracts';

/** Ask Claude (through the engine) to change the edit the way the editor said. Takes 10 to 30 seconds. */
export async function reviseEdit(body: { edl: Edl; instruction: string; durationS: number }): Promise<{ edl: Edl; note: string }> {
  let r: Response;
  try {
    r = await fetch('/api/revise', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('The engine is not running (pnpm dev), so the request was not sent.');
  }
  const j = (await r.json().catch(() => ({}))) as { edl?: Edl; note?: string; error?: string };
  if (r.status === 404) throw new Error('The engine that is running cannot change edits yet. Restart it (pnpm dev).');
  if (!r.ok || !j.edl) throw new Error(j.error || `Claude could not change the edit (${r.status})`);
  return { edl: j.edl, note: j.note ?? '' };
}
