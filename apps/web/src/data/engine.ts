import type { Analysis, Edl, StyleId } from '@mr/contracts';

/** Client for the local AI engine (apps/engine, proxied by Vite at /api and /media). */
export type EngineStatus = {
  state: 'uploaded' | 'transcribing' | 'watching' | 'thinking' | 'done' | 'failed';
  step: string;
  error?: string;
  analysis?: Analysis;
  transcript?: { start: number; end: number; text: string }[];
  timings?: Record<string, number>;
};

export type ExportStatus = { state: 'rendering' | 'done' | 'failed'; step: string; error?: string; seconds?: number; updatedAt?: string };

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
  /** Render the edit to an MP4 on this Mac; poll exportStatus, then download from exportUrl. */
  async exportReel(id: string, edl: Edl, styleId: StyleId): Promise<void> {
    const r = await fetch(`/api/videos/${id}/export`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ edl, styleId }) });
    if (!r.ok) throw new Error(`Could not start the export (${r.status})`);
  },
  /** The first frame as the render makes it (PNG, 0.5 s); resolves with the image URL after about 5 s. */
  async renderStill(id: string, edl: Edl, styleId: StyleId): Promise<string> {
    const r = await fetch(`/api/videos/${id}/still`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ edl, styleId }) });
    const body = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!r.ok || !body.url) throw new Error(body.error ?? `Could not make the first frame (${r.status})`);
    return body.url;
  },
  /** Render a trial reel: the reel that is already on Instagram with the new hook on top. `id` is the video's own id. */
  async exportTrial(id: string, body: { reelCode: string; hookText: string; rank: number; styleId: StyleId; hookTop?: number; hookHeight?: number; hookSize?: number }): Promise<void> {
    const r = await fetch(`/api/videos/${id}/export-trial`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`Could not start the export (${r.status})`);
  },
  async exportStatus(id: string): Promise<ExportStatus> {
    const r = await fetch(`/api/videos/${id}/export`);
    if (!r.ok) throw new Error(`Export status ${r.status}`);
    return (await r.json()) as ExportStatus;
  },
  exportUrl: (id: string) => `/export/${id}`,
  async status(id: string): Promise<EngineStatus> {
    const r = await fetch(`/api/videos/${id}/status`);
    if (!r.ok) throw new Error(`Engine status ${r.status}`);
    return (await r.json()) as EngineStatus;
  },
};
