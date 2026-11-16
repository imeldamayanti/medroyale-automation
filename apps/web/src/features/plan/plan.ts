import { compact } from '../../lib/format';
import { isoToUkWall, ukWallToIso } from '../../lib/time';
import type { Assignment, PlanData, RebuildAction, SourceReel } from './types';

export type Tier = 'Bagus' | 'Sedeng' | 'Kurang';

export type Rules = {
  /** A source rests this many days after its last use (PRD min_age_weeks = 4). */
  minAgeDays: number;
  /** Full videos only: a reel shorter than this is a skit, not a game. */
  minDurationS: number;
  /** Words in the name or caption that rule a reel out (Nigeria trials flopped; QMUL and PAX promos are not games). */
  avoid: string[];
  /** A Kurang reel has views up to this many times the account median. */
  kurangMaxViewsX: number;
};

export const DEFAULT_RULES: Rules = { minAgeDays: 28, minDurationS: 25, avoid: ['nigeria', 'qmul', 'scrubs'], kurangMaxViewsX: 1.5 };

/** All Full, 4 posts a week (Imelda, 9 Nov): Tue, Thu, Sat, Sun at 18:00 UK; Monday is skipped. `day` = days after Monday. */
export const SLOTS: { rank: number; day: number; tier: Tier }[] = [
  { rank: 1, day: 1, tier: 'Bagus' },
  { rank: 2, day: 3, tier: 'Bagus' },
  { rank: 3, day: 5, tier: 'Sedeng' },
  { rank: 4, day: 6, tier: 'Kurang' },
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

/** 18:00 on a London clock, `day` days after the Monday (handles GMT and BST). */
export const slotPost = (weekStart: string, day: number): string => ukWallToIso(`${addDays(weekStart, day)}T18:00`);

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
export function matchAssignments(assignments: Assignment[], reels: SourceReel[]): { byReel: Map<string, Assignment[]>; unmatched: Assignment[] } {
  const byReel = new Map<string, Assignment[]>();
  const unmatched: Assignment[] = [];
  const byCode = new Map(reels.filter((r) => r.code).map((r) => [r.code, r]));
  const put = (r: SourceReel, a: Assignment) => byReel.set(r.id, [...(byReel.get(r.id) ?? []), a]);
  for (const a of assignments) {
    const hits = a.sourceCodes.map((c) => byCode.get(c)).filter((r): r is SourceReel => r !== undefined);
    if (hits.length > 0) {
      hits.forEach((r) => put(r, a));
      continue;
    }
    const tv = titleViews(a.title);
    const near = tv ? reels.filter((r) => Math.abs(r.views - tv.views) <= tv.tol) : [];
    if (near.length === 1) put(near[0]!, a);
    else if (a.title.trim()) unmatched.push(a);
  }
  return { byReel, unmatched };
}

export type Candidate = {
  reel: SourceReel;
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
  retention3s: number;
  title: string;
  why: string;
  rebuildActions: RebuildAction[];
  /** Set when a plan row used this reel before. */
  lastUsedByPlan: string | null;
};

export type WeekPlan = {
  weekStart: string;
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

function whyPicked(tier: Tier, c: Candidate, medianViews: number, syncedAt: string): string {
  const r = c.reel;
  const bucket = tier === 'Bagus' ? 'Bagus (Works).' : tier === 'Sedeng' ? 'Sedeng.' : 'Kurang.';
  const parts = [
    `${bucket} views ${compact(r.views)} (median akun ${compact(medianViews)})`,
    `3 s retention ${c.retention3s.toFixed(1)}% (skip ${r.skipRate!.toFixed(1)}%)`,
    ...(r.avgWatchTimeS !== null ? [`watch time ${Math.round(r.avgWatchTimeS)} s`] : []),
    ...(r.durationS !== null ? [`durasi ${Math.round(r.durationS)} s`] : []),
  ];
  const extra = tier === 'Kurang' ? ' Hook yang jadi perbaikan.' : '';
  const used = c.usedBy.length > 0 ? ` Terakhir dipakai ${c.lastUsed}.` : '';
  return `${parts.join(', ')}. Sumber ${r.code || r.id}.${extra}${used} Data IG per ${shortDate(syncedAt)}.`;
}

/** One slot filled with one candidate; the screen also uses it when a person swaps the video by hand. */
export function makePick(weekStart: string, slot: { rank: number; day: number; tier: Tier }, c: Candidate, medianViews: number, syncedAt: string): Pick {
  const day = addDays(weekStart, slot.day);
  const weeks = Math.round(daysBetween(ukDay(c.reel.publishedAt), day) / 7);
  return {
    rank: slot.rank,
    tier: slot.tier,
    post: slotPost(weekStart, slot.day),
    reel: c.reel,
    retention3s: c.retention3s,
    title: `${baseTitle(c.reel)} — ${compact(c.reel.views)} (${weeks}w)`,
    why: whyPicked(slot.tier, c, medianViews, syncedAt),
    rebuildActions: ['New hook'],
    lastUsedByPlan: c.usedBy.length > 0 ? c.lastUsed : null,
  };
}

/** Picks the week's Full reels: 2 Bagus (most views), 1 Sedeng (best quality above the median), 1 Kurang (weak views, best retention). */
export function pickWeek(data: PlanData, weekStart: string, rules: Rules = DEFAULT_RULES): WeekPlan {
  const { reels, syncedAt } = data;
  // Rows of the week being planned are ours: they must not block the same reels when the plan is redone.
  const others = data.assignments.filter((a) => a.weekStart !== weekStart);
  const { byReel, unmatched } = matchAssignments(others, reels);

  const medianViews = median(reels.filter((r) => r.views > 0).map((r) => r.views));
  const measured = reels.filter((r) => r.skipRate !== null && r.views > 0);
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
    candidates.push({ reel: r, retention3s: retention3s(r)!, score: signals.reduce((a, b) => a + b, 0) / signals.length, lastUsed, eligibleFrom, usedBy });
  }
  candidates.sort((a, b) => b.reel.views - a.reel.views);

  const picked = new Set<string>();
  const picks: Pick[] = [];
  for (const slot of SLOTS) {
    const day = addDays(weekStart, slot.day);
    const open = candidates.filter((c) => !picked.has(c.reel.id) && c.eligibleFrom <= day);
    let best: Candidate | undefined;
    if (slot.tier === 'Bagus') best = open[0];
    else if (slot.tier === 'Sedeng') best = open.filter((c) => c.reel.views >= medianViews).sort((a, b) => b.score - a.score)[0];
    else best = open.filter((c) => c.reel.views <= medianViews * rules.kurangMaxViewsX).sort((a, b) => b.retention3s - a.retention3s)[0];
    if (!best) continue;
    picked.add(best.reel.id);
    picks.push(makePick(weekStart, slot, best, medianViews, syncedAt));
  }

  return { weekStart, medianViews, medianRetention, poolSize: candidates.length, unmatched: unmatched.length, candidates, picks };
}
