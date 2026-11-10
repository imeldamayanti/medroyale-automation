import type { Analysis } from '@mr/contracts';

/** Client for the local AI engine (apps/engine, proxied by Vite at /api and /media). */
export type EngineStatus = {
  state: 'uploaded' | 'transcribing' | 'watching' | 'thinking' | 'done' | 'failed';
  step: string;
  error?: string;
  analysis?: Analysis;
  transcript?: { start: number; end: number; text: string }[];
  timings?: Record<string, number>;
};

export type PastHook = { text: string; views: number; retention3s?: number };
export type AnalyzeBody = { episode: string; postedHooks: string[]; pastHooks: PastHook[] };

export const engine = {
  async available(): Promise<boolean> {
    try {
      const r = await fetch('/api/health');
      return r.ok && ((await r.json()) as { ok?: boolean }).ok === true;
    } catch {
      return false;
    }
  },
  async upload(file: File): Promise<{ id: string; src: string }> {
    const r = await fetch(`/api/videos?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file });
    if (!r.ok) throw new Error(`Upload failed (${r.status})`);
    return (await r.json()) as { id: string; src: string };
  },
  async analyze(id: string, body: AnalyzeBody): Promise<void> {
    const r = await fetch(`/api/videos/${id}/analyze`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`Could not start the AI (${r.status})`);
  },
  async status(id: string): Promise<EngineStatus> {
    const r = await fetch(`/api/videos/${id}/status`);
    if (!r.ok) throw new Error(`Engine status ${r.status}`);
    return (await r.json()) as EngineStatus;
  },
};
