import type { VideoStore } from './store';

/**
 * "Upload otomatis": arms (or disarms) the videos of this UK week for auto-post. Armed means `autoPost: true` on the video;
 * the poster (igPublish) then posts it at its post time. Nothing posts by itself without it.
 */
const UK = 'Europe/London';
const DAY = 86_400_000;

/** The UK calendar day (YYYY-MM-DD) of an ISO time. */
export function ukDate(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: UK, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
}

/** The Monday to Sunday UK week (YYYY-MM-DD, YYYY-MM-DD) that `now` falls in. */
export function ukWeek(now: Date): { start: string; end: string } {
  const today = new Date(`${ukDate(now.toISOString())}T00:00:00.000Z`);
  const start = new Date(today.getTime() - ((today.getUTCDay() + 6) % 7) * DAY);
  return { start: start.toISOString().slice(0, 10), end: new Date(start.getTime() + 6 * DAY).toISOString().slice(0, 10) };
}

const POSTED = new Set(['posting', 'posted', 'measured']);
const ARMABLE = new Set(['scheduled', 'ready']);

export type ArmResult = {
  /** Videos whose switch was changed. */
  changed: string[];
  /** Videos of this week that are too far past their post time to post: left alone. */
  skippedLate: string[];
};

export async function armWeek(o: { store: VideoStore; now: Date; maxLateMs: number; on: boolean }): Promise<ArmResult> {
  const week = ukWeek(o.now);
  const out: ArmResult = { changed: [], skippedLate: [] };
  for (const { video: v } of await o.store.list()) {
    const day = ukDate(v.postAtUk);
    if (day < week.start || day > week.end || v.igMediaId || POSTED.has(v.status)) continue;
    if (o.on) {
      if (!ARMABLE.has(v.status) || !v.scheduleApprovedBy) continue;
      if (o.now.getTime() - Date.parse(v.postAtUk) > o.maxLateMs) {
        out.skippedLate.push(v.videoId);
        continue;
      }
      if (v.autoPost === true) continue;
    } else if (v.autoPost !== true) continue;
    // Write onto the newest copy: the video may have been saved while this ran.
    const latest = (await o.store.get(v.videoId)) ?? { video: v, hooks: [] };
    await o.store.put({ ...latest, video: { ...latest.video, autoPost: o.on } });
    out.changed.push(v.videoId);
  }
  return out;
}
