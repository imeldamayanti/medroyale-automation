import type { DataSource } from './DataSource';
import type { AnalyzeBody } from './engine';

/** What the AI gets besides the video: hooks never to repeat, and past hooks with how they performed. */
export async function analyzeBody(data: DataSource, episode: string): Promise<AnalyzeBody> {
  const [postedHooks, reels] = await Promise.all([data.postedHooks(), data.listReels()]);
  const pastHooks = reels.filter((r) => r.hookText).map((r) => ({ text: r.hookText, views: r.views, retention3s: r.retention3s }));
  return { episode, postedHooks, pastHooks };
}
