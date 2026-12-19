import { compact } from '../../lib/format';
import { isoToUkWall, ukWallToIso } from '../../lib/time';
import type { Assignment, PlanData, RebuildAction, SourceReel } from './types';

export type Tier = 'Top' | 'Mid' | 'Weak';

export type Rules = {
  /** A source rests this many days after its last use (PRD min_age_weeks = 4). */
  minAgeDays: number;
  /** Full videos only: a reel shorter than this is a skit, not a game. */
  minDurationS: number;
  /** Words in the name or caption that rule a reel out (Nigeria trials flopped; QMUL and PAX promos are not games). */
  avoid: string[];
  /** A Weak reel has views up to this many times the account median. */
  kurangMaxViewsX: number;
  /** A Mid reel has at least this many times the account median, so it is a mid performer, not a weak one that scores well. */
  sedengMinViewsX: number;
};

export const DEFAULT_RULES: Rules = { minAgeDays: 28, minDurationS: 25, avoid: ['nigeria', 'qmul', 'scrubs'], kurangMaxViewsX: 1.5, sedengMinViewsX: 2 };

/** All Full, 4 posts a week (Imelda, 9 Nov): Tue, Thu, Sat, Sun at 18:00 UK; Monday is skipped. `day` = days after Monday. */
export type Slot = { rank: number; day: number; tier: Tier; /** "HH:MM" on a London clock. 18:00 when missing. */ time?: string };
export const SLOTS: Slot[] = [
  { rank: 1, day: 1, tier: 'Top' },
  { rank: 2, day: 3, tier: 'Top' },
  { rank: 3, day: 5, tier: 'Mid' },
  { rank: 4, day: 6, tier: 'Weak' },
];

const DAY = 86_400_000;
const ymdMs = (ymd: string) => Date.parse(`${ymd}T12:00:00Z`);

export const addDays = (ymd: string, n: number): string => new Date(ymdMs(ymd) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string): number => Math.round((ymdMs(b) - ymdMs(a)) / DAY);
const ukDay = (iso: string): string => isoToUkWall(iso).slice(0, 10);

/** The UK Monday of the week a moment falls in, "YYYY-MM-DD". */
export function weekStartOf(d: Date): string {
  const ymd = ukDay(d.toISOString());
  const dow = new Date(`${ymd}T12:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(ymd, -((dow + 6) % 7));
}

/** 18:00 (or `time`) on a London clock, `day` days after the Monday (handles GMT and BST). */
export const slotPost = (weekStart: string, day: number, time = '18:00'): string => ukWallToIso(`${addDays(weekStart, day)}T${time}`);

export const retention3s = (r: SourceReel): number | null => (r.skipRate === null ? null : 100 - r.skipRate);

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

/** "21.8K" in a plan title → the views it stands for, with the rounding it hides. */
function titleViews(title: string): { views: number; tol: number } | null {
  const m = title.match(/(\d+(?:\.\d+)?)\s*([kKmM])\b/);
  if (!m) return null;
  const unit = m[2]!.toLowerCase() === 'm' ? 1_000_000 : 1_000;
  const decimals = (m[1]!.split('.')[1] ?? '').length;
  const views = Number(m[1]) * unit;
  // The title was written weeks ago and views keep growing, so allow 2% drift on top of the rounding.
  return { views, tol: (0.5 * unit) / 10 ** decimals + views * 0.02 };
}

/**
 * Which reel each plan row used. An Instagram code in Source, Posted URL or Note wins. Old rows have none,
 * so the views in the title ("— 21.8K (33w)") may place them when exactly one reel fits; otherwise the row is
 * reported as unmatched instead of guessed.
 */
export function matchAssignments(assignments: Assignment[], reels: SourceReel[]): { byReel: Map<string, Assignment[]>; unmatched: Assignment[]; videoOf: Map<string, string> } {
  const unmatched: Assignment[] = [];
  const byCode = new Map(reels.filter((r) => r.code).map((r) => [r.code, r]));
  // Codes are 11 characters; shorter ones would match ordinary words in the notes.
  const longCodes = reels.filter((r) => r.code.length >= 8);

  // A trial reel is a repost of its source, so the reels one plan row touches are the same video.
  const parent = new Map<string, string>(reels.map((r) => [r.id, r.id]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  const rowsOf = new Map<string, Assignment[]>();

  for (const a of assignments) {
    const hits = new Map<string, SourceReel>();
    for (const c of a.sourceCodes) {
      const r = byCode.get(c);
      if (r) hits.set(r.id, r);
    }
    const text = `${a.title} ${a.hook} ${a.hookChoices} ${a.whyPicked} ${a.note}`;
    for (const r of longCodes) if (text.includes(r.code)) hits.set(r.id, r);
    const tv = titleViews(a.title);
    const near = tv ? reels.filter((r) => Math.abs(r.views - tv.views) <= tv.tol) : [];
    if (near.length === 1) hits.set(near[0]!.id, near[0]!);

    if (hits.size === 0) {
      if (a.title.trim()) unmatched.push(a);
      continue;
    }
    const ids = [...hits.keys()];
    for (const id of ids.slice(1)) parent.set(find(id), find(ids[0]!));
    for (const id of ids) rowsOf.set(id, [...(rowsOf.get(id) ?? []), a]);
  }

  // Every reel of a video carries the rows of the whole video.
  const group = new Map<string, Map<string, Assignment>>();
  for (const [id, rows] of rowsOf) {
    const root = find(id);
    const g = group.get(root) ?? new Map<string, Assignment>();
    rows.forEach((a) => g.set(a.id, a));
    group.set(root, g);
  }
  const byReel = new Map<string, Assignment[]>();
  const videoOf = new Map<string, string>();
  for (const r of reels) {
    videoOf.set(r.id, find(r.id));
    const g = group.get(find(r.id));
    if (g) byReel.set(r.id, [...g.values()]);
  }
  return { byReel, unmatched, videoOf };
}

export type Candidate = {
  reel: SourceReel;
  /** Reels that are the same video (a trial reel and its source) share this id; a week never holds two of them. */
  videoId: string;
  retention3s: number;
  /** Mean percentile of retention, watch time and (shares + saves) / reach among all measured reels (PRD section 6). */
  score: number;
  /** Newest of the reel's publish day and the post day of a Done or Upload IG row that used it. */
  lastUsed: string;
  /** First day it may be posted again. */
  eligibleFrom: string;
  usedBy: Assignment[];
};

export type Pick = {
  rank: number;
  tier: Tier;
  post: string;
  reel: SourceReel;
  videoId: string;
  retention3s: number;
  title: string;
  why: string;
  rebuildActions: RebuildAction[];
  /** Set when a plan row used this reel before. */
  lastUsedByPlan: string | null;
};

export type WeekPlan = {
  weekStart: string;
  /** Reels posted before this week: the ones the medians are taken over. */
  knownCount: number;
  medianViews: number;
  medianRetention: number;
  poolSize: number;
  unmatched: number;
  candidates: Candidate[];
  picks: Pick[];
};

const pct = (v: number, all: number[]): number => {
  if (all.length < 2) return 0.5;
  const below = all.filter((x) => x < v).length;
  const same = all.filter((x) => x === v).length;
  return (below + (same - 1) / 2) / (all.length - 1);
};

const hay = (r: SourceReel) => `${r.name} ${r.caption}`.toLowerCase();
const shortDate = (iso: string) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }).format(new Date(iso)) : '—');

/** First two caption lines: "16-Doctor Medic vs Medic Tournament Round of 16: Match 8". */
export const baseTitle = (r: SourceReel) => (r.caption.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 2).join(' ') || r.name).slice(0, 80);

const UK_DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** "2026-10-24" → "24 Oct 2026". */
const ukDate = (ymd: string): string => UK_DATE.format(new Date(`${ymd}T12:00:00Z`));

/** The line written to Notion's "Why picked" column. Plain UK English: the manager reads it too. */
function whyPicked(tier: Tier, c: Candidate, medianViews: number, syncedAt: string): string {
  const r = c.reel;
  const parts = [
    `${tier}. Views ${compact(r.views)} (account median ${compact(medianViews)})`,
    `3 s retention ${c.retention3s.toFixed(1)}% (skip rate ${r.skipRate!.toFixed(1)}%)`,
    ...(r.avgWatchTimeS !== null ? [`average watch time ${Math.round(r.avgWatchTimeS)} s${r.durationS !== null ? ` of ${Math.round(r.durationS)} s` : ''}`] : r.durationS !== null ? [`duration ${Math.round(r.durationS)} s`] : []),
  ];
  const extra = tier === 'Weak' ? ' The hook is the fix.' : '';
  const used = c.usedBy.length > 0 ? ` Last used ${ukDate(c.lastUsed)}.` : '';
  return `${parts.join(', ')}. Source ${r.code || r.id}.${extra}${used} Instagram numbers as of ${shortDate(syncedAt)}.`;
}

/** One slot filled with one candidate; the screen also uses it when a person swaps the video by hand. */
export function makePick(weekStart: string, slot: Slot, c: Candidate, medianViews: number, syncedAt: string): Pick {
  const day = addDays(weekStart, slot.day);
  const weeks = Math.round(daysBetween(ukDay(c.reel.publishedAt), day) / 7);
  return {
    rank: slot.rank,
    tier: slot.tier,
    post: slotPost(weekStart, slot.day, slot.time),
    reel: c.reel,
    videoId: c.videoId,
    retention3s: c.retention3s,
    title: `${baseTitle(c.reel)} — ${compact(c.reel.views)} (${weeks}w)`,
    why: whyPicked(slot.tier, c, medianViews, syncedAt),
    rebuildActions: ['New hook'],
    lastUsedByPlan: c.usedBy.length > 0 ? c.lastUsed : null,
  };
}

/** Picks the week's Full reels: 2 Top (most views), 1 Mid (best quality well above the median), 1 Weak (views around the median, best retention). */
export function pickWeek(data: PlanData, weekStart: string, rules: Rules = DEFAULT_RULES): WeekPlan {
  const { reels, syncedAt } = data;
  // Rows of the week being planned are ours: they must not block the same reels when the plan is redone.
  const others = data.assignments.filter((a) => a.weekStart !== weekStart);
  const { byReel, unmatched, videoOf } = matchAssignments(others, reels);

  // A week is judged against the reels that existed before it. Only today's numbers are known (one snapshot),
  // so this is "the reels posted before the week, with their numbers as of the last sync".
  const known = reels.filter((r) => {
    const day = ukDay(r.publishedAt);
    return day !== '' && day < weekStart;
  });
  const medianViews = median(known.filter((r) => r.views > 0).map((r) => r.views));
  const measured = known.filter((r) => r.skipRate !== null && r.views > 0);
  const medianRetention = median(measured.map((r) => retention3s(r)!));
  const rets = measured.map((r) => retention3s(r)!);
  const wts = measured.filter((r) => r.avgWatchTimeS !== null).map((r) => r.avgWatchTimeS!);
  const engs = measured.filter((r) => r.reach > 0).map((r) => (r.shares + r.saved) / r.reach);

  const lastSlotDay = addDays(weekStart, Math.max(...SLOTS.map((s) => s.day)));
  const candidates: Candidate[] = [];
  for (const r of measured) {
    if (r.durationS === null || r.durationS < rules.minDurationS) continue;
    if (rules.avoid.some((w) => w.trim() && hay(r).includes(w.trim().toLowerCase()))) continue;
    const rows = byReel.get(r.id) ?? [];
    if (rows.some((a) => a.phase === 'Change' || a.phase === 'Approved')) continue;
    const usedBy = rows.filter((a) => (a.phase === 'Done' || a.phase === 'Upload IG') && a.post);
    const lastUsed = [ukDay(r.publishedAt), ...usedBy.map((a) => ukDay(a.post!))].filter(Boolean).sort().at(-1) ?? '';
    const eligibleFrom = lastUsed ? addDays(lastUsed, rules.minAgeDays) : '';
    if (eligibleFrom > lastSlotDay) continue;
    const signals = [
      pct(retention3s(r)!, rets),
      ...(r.avgWatchTimeS !== null ? [pct(r.avgWatchTimeS, wts)] : []),
      ...(r.reach > 0 ? [pct((r.shares + r.saved) / r.reach, engs)] : []),
    ];
    candidates.push({ reel: r, videoId: videoOf.get(r.id) ?? r.id, retention3s: retention3s(r)!, score: signals.reduce((a, b) => a + b, 0) / signals.length, lastUsed, eligibleFrom, usedBy });
  }
  candidates.sort((a, b) => b.reel.views - a.reel.views);
  // Mid: well above the account median, but never stricter than the middle of the pool, so a short list still fills the slot.
  const midMin = Math.min(medianViews * rules.sedengMinViewsX, median(candidates.map((c) => c.reel.views)));

  const picked = new Set<string>();
  const picks: Pick[] = [];
  for (const slot of SLOTS) {
    const day = addDays(weekStart, slot.day);
    const open = candidates.filter((c) => !picked.has(c.videoId) && c.eligibleFrom <= day);
    let best: Candidate | undefined;
    if (slot.tier === 'Top') best = open[0];
    else if (slot.tier === 'Mid') best = open.filter((c) => c.reel.views >= midMin).sort((a, b) => b.score - a.score)[0];
    else best = open.filter((c) => c.reel.views <= medianViews * rules.kurangMaxViewsX).sort((a, b) => b.retention3s - a.retention3s)[0];
    if (!best) continue;
    picked.add(best.videoId);
    picks.push(makePick(weekStart, slot, best, medianViews, syncedAt));
  }

  return { weekStart, knownCount: known.length, medianViews, medianRetention, poolSize: candidates.length, unmatched: unmatched.length, candidates, picks };
}

/** Extra videos start at rank 5 (the four planned slots are 1 to 4); a trial reel's rank goes up to 8. */
export const EXTRA_FIRST_RANK = 5;
export const MAX_RANK = 8;
/** Extras are posted at 18:30 UK, half an hour after the planned slots, so they never share a minute with one. */
const EXTRA_TIME = '18:30';
/** An extra needs this long before its post time to be approved, rendered and sent. */
const EXTRA_LEAD_MS = 15 * 60_000;

/** The slot of an extra video: today at 18:30 UK while that is still 15 minutes away, else the next day; never past Sunday. */
export function extraSlot(weekStart: string, rank: number, now: Date): Slot {
  for (let day = 0; day < 7; day++) {
    if (Date.parse(slotPost(weekStart, day, EXTRA_TIME)) - now.getTime() >= EXTRA_LEAD_MS) return { rank, day, tier: 'Mid', time: EXTRA_TIME };
  }
  return { rank, day: 6, tier: 'Mid', time: EXTRA_TIME };
}

/**
 * The analysis for an extra video: the best quality reel (retention, watch time, shares and saves) that is well above the
 * account median, like the Mid slot, among the reels the week is not using and that are not resting on `day`. When none is
 * above that line, the one with the most views. Undefined when nothing is left.
 */
export function pickExtra(plan: WeekPlan, taken: ReadonlySet<string>, day: string, rules: Rules = DEFAULT_RULES): Candidate | undefined {
  const open = plan.candidates.filter((c) => !taken.has(c.videoId) && c.eligibleFrom <= day);
  const midMin = Math.min(plan.medianViews * rules.sedengMinViewsX, median(plan.candidates.map((c) => c.reel.views)));
  return open.filter((c) => c.reel.views >= midMin).sort((a, b) => b.score - a.score)[0] ?? open[0];
}
