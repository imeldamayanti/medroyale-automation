import { LiveDataSource, type LiveBackend, type StoredVideo } from './LiveDataSource';
import type { PlanData } from '../features/plan/types';

async function failure(r: Response, what: string): Promise<Error> {
  try {
    const j = (await r.json()) as { error?: unknown };
    if (typeof j.error === 'string' && j.error) return new Error(`${what}: ${j.error}`);
  } catch {
    /* not JSON */
  }
  return new Error(`${what} (${r.status})`);
}

/** The local engine (apps/engine, proxied at /api): videos in its store, real numbers from Notion. */
export const httpLiveBackend: LiveBackend = {
  async loadVideos() {
    const r = await fetch('/api/store/videos');
    if (!r.ok) throw await failure(r, 'Could not load your videos');
    return (await r.json()) as StoredVideo[];
  },

  async saveVideo(stored) {
    const r = await fetch(`/api/store/videos/${encodeURIComponent(stored.video.videoId)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(stored),
    });
    if (!r.ok) throw await failure(r, 'Could not save the video');
  },

  async loadPlanData() {
    try {
      // Ask first: a missing Notion token is a normal state, not a failed request.
      const status = await fetch('/api/notion/status');
      if (!status.ok || ((await status.json()) as { configured?: boolean }).configured !== true) return null;
      const r = await fetch('/api/notion/plan-data');
      return r.ok ? ((await r.json()) as PlanData) : null;
    } catch {
      return null;
    }
  },
};

/** Opens the live data source, or throws when the engine is not running. */
export async function createLiveDataSource(): Promise<LiveDataSource> {
  return LiveDataSource.create(httpLiveBackend);
}
