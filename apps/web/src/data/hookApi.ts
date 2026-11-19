/** Ask the engine for new hooks written by Claude. Takes 10 to 30 seconds. */
export async function rewriteHooks(body: { context: string; current?: string; instruction?: string; used?: string[]; n?: number }): Promise<{ text: string; reason: string }[]> {
  let r: Response;
  try {
    r = await fetch('/api/hooks/rewrite', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('The engine is not running (pnpm dev), so Claude cannot write hooks.');
  }
  const j = (await r.json().catch(() => ({}))) as { hooks?: { text: string; reason: string }[]; error?: string };
  if (r.status === 404) throw new Error('The engine that is running does not have the hook writer yet. Restart it (pnpm dev).');
  if (!r.ok || !j.hooks) throw new Error(j.error || `Claude could not write hooks (${r.status})`);
  return j.hooks;
}
