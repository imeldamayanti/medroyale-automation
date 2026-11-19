import { describe, expect, it } from 'vitest';
import { addDays, extraSlot, matchAssignments, median, pickExtra, pickWeek, retention3s, slotPost, weekStartOf } from './plan';
import type { Assignment, PlanData, SourceReel } from './types';

const reel = (code: string, views: number, skip: number | null, over: Partial<SourceReel> = {}): SourceReel => ({
  id: `id-${code}`, code, name: `Reel ${code}`, caption: `Caption ${code}`, permalink: `https://www.instagram.com/reel/${code}/`,
  publishedAt: '2026-03-01T10:00:00.000+00:00', metricsUpdatedAt: '2026-11-09T06:02:00.000+00:00',
  views, reach: views * 0.6, avgWatchTimeS: 30, skipRate: skip, shares: 10, saved: 10, durationS: 70, ...over,
});

const asg = (code: string, phase: string, weekStart: string, post: string | null, over: Partial<Assignment> = {}): Assignment => ({
  id: `asg-${code}-${weekStart}`, title: `Row for ${code}`, phase, type: 'Full', rank: 1, weekStart, post,
  hook: '', hookChoices: '', whyPicked: '', postedUrl: '', note: '', sourceCodes: [code], ...over,
});

/** Eight weak fillers keep the account median low (5.5K). */
const fillers = Array.from({ length: 8 }, (_, i) => reel(`L${i}`, 3000 + i * 100, 50, { avgWatchTimeS: 5, durationS: 10 }));

const base = (): SourceReel[] => [
  reel('A', 30000, 30), // best views
  reel('B', 25000, 35),
  reel('C', 20000, 38, { avgWatchTimeS: 20, shares: 1, saved: 1 }),
  reel('D', 12000, 25, { avgWatchTimeS: 50, shares: 90, saved: 90 }), // best quality among the mid reels
  reel('E', 5000, 20), // weak views, strong retention
  reel('F', 5500, 40),
  reel('K', 6000, 15, { avgWatchTimeS: 8, shares: 0, saved: 0 }), // strongest retention, weak elsewhere
  reel('G', 40000, 28), // used 7 days before the first slot
  reel('H', 38000, 28, { caption: 'Nigeria round 2' }), // avoided keyword
  reel('I', 36000, 28, { durationS: 10 }), // too short
  reel('J', 35000, 28), // active row in another week
  ...fillers,
];

const data = (reels: SourceReel[], assignments: Assignment[] = []): PlanData => ({ reels, assignments, syncedAt: '2026-11-09T06:02:00.000+00:00' });

const WEEK = '2026-11-16';
const rows = [
  asg('G', 'Done', '2026-11-09', '2026-11-10T18:00:00.000+00:00'),
  asg('J', 'Change', '2026-11-09', '2026-11-12T18:00:00.000+00:00'),
  asg('K', 'Change', '2026-11-09', '2026-11-14T18:00:00.000+00:00'),
];

describe('helpers', () => {
  it('retention3s is 100 minus the skip rate', () => {
    expect(retention3s(reel('X', 1, 32.2))).toBeCloseTo(67.8, 5);
    expect(retention3s(reel('X', 1, null))).toBeNull();
  });
  it('median of an odd and an even list', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });
  it('weekStartOf gives the UK Monday', () => {
    expect(weekStartOf(new Date('2026-11-16T09:00:00Z'))).toBe('2026-11-16');
    expect(weekStartOf(new Date('2026-11-18T12:00:00Z'))).toBe('2026-11-16');
    expect(weekStartOf(new Date('2026-11-22T23:30:00Z'))).toBe('2026-11-16');
  });
  it('addDays crosses month ends', () => expect(addDays('2026-11-29', 3)).toBe('2026-12-02'));
  it('slotPost is 18:00 on a London clock, in GMT and in BST', () => {
    expect(slotPost('2026-11-16', 1)).toBe('2026-11-17T18:00:00.000Z');
    expect(slotPost('2026-07-13', 1)).toBe('2026-07-14T17:00:00.000Z');
  });
});

describe('matchAssignments', () => {
  it('matches by an Instagram code first', () => {
    const { byReel } = matchAssignments([asg('A', 'Done', '2026-11-02', '2026-11-04T18:00:00Z')], base());
    expect(byReel.get('id-A')).toHaveLength(1);
  });
  it('falls back to the views in the title when exactly one reel fits', () => {
    const r = [reel('P', 21826, 30), reel('Q', 50000, 30)];
    const a = asg('', 'Done', '2026-11-02', '2026-11-04T18:00:00Z', { sourceCodes: [], title: '16-Doctor Round of 16, Match 8 — 21.8K (33w)' });
    const { byReel, unmatched } = matchAssignments([a], r);
    expect(byReel.get('id-P')).toHaveLength(1);
    expect(unmatched).toHaveLength(0);
  });
  it('reports a row it cannot place instead of guessing', () => {
    const r = [reel('P', 21826, 30), reel('Q', 21800, 30)];
    const a = asg('', 'Done', '2026-11-02', '2026-11-04T18:00:00Z', { sourceCodes: [], title: 'Match — 21.8K (33w)' });
    expect(matchAssignments([a], r).unmatched).toHaveLength(1);
  });
});

describe('one video, many reels', () => {
  // A trial reel is a repost of its source: both are the same video for resting purposes.
  const SRC = 'SRCCODE0001';
  const TRI = 'TRICODE0002';
  const pair = () => [reel(SRC, 44415, 30), reel(TRI, 61819, 29), ...base().slice(0, 4), ...fillers];

  it('links a trial reel to its source through the row that holds both, so a later use of one rests both', () => {
    const rows = [
      // Sep 6: the plan row names the source by title views and the trial by its Posted URL.
      asg('', 'Upload IG', '2026-09-01', '2026-09-06T16:00:00.000Z', { sourceCodes: [TRI], title: 'Medic vs medic — 44.3K (25w)' }),
      // Oct 29: a later row reposted the trial reel (60.9K in the title) as a source.
      asg('', 'Upload IG', '2026-10-26', '2026-10-29T18:00:00.000Z', { sourceCodes: [], title: 'Medic vs medic — 60.9K (6w)' }),
    ];
    const codes = pickWeek(data(pair(), rows), WEEK).candidates.map((c) => c.reel.code);
    expect(codes).not.toContain(SRC);
    expect(codes).not.toContain(TRI);
  });

  it('finds a reel code written in the hook notes (DO NOT REUSE … trial CODE)', () => {
    const row = asg('', 'Done', '2026-11-09', '2026-11-10T18:00:00.000Z', {
      sourceCodes: [],
      title: 'SHO vs Registrar — 44.4K (36w)',
      hookChoices: "DO NOT REUSE: 'When in doubt' already posted on this video (trial TRICODE0002, 14 Sep)",
    });
    const { byReel } = matchAssignments([row], pair());
    expect(byReel.get(`id-${SRC}`)).toHaveLength(1);
    expect(byReel.get(`id-${TRI}`)).toHaveLength(1);
  });

  it('never puts both reels of one video in the same week', () => {
    const rows = [asg('', 'Upload IG', '2026-09-01', '2026-09-06T16:00:00.000Z', { sourceCodes: [TRI], title: 'Medic vs medic — 44.3K (25w)' })];
    const plan = pickWeek(data([reel(SRC, 44415, 30), reel(TRI, 61819, 29), ...fillers], rows), WEEK);
    const codes = plan.picks.map((p) => p.reel.code);
    expect(codes.filter((c) => c === SRC || c === TRI)).toHaveLength(1);
    expect(plan.picks[0]!.videoId).toBe(plan.candidates.find((c) => c.reel.code === codes[0])!.videoId);
  });

  it('does not mistake a short code for a word in the notes', () => {
    const row = asg('', 'Done', '2026-11-09', '2026-11-10T18:00:00.000Z', { sourceCodes: [], title: 'Mystery — 1.2K', hookChoices: 'A good hook' });
    expect(matchAssignments([row], base()).byReel.size).toBe(0);
  });
});

describe('an extra video for the week', () => {
  it('slotPost takes a time of day, on a London clock', () => {
    expect(slotPost('2026-11-16', 3, '18:30')).toBe('2026-11-19T18:30:00.000Z');
    expect(slotPost('2026-07-13', 1, '18:30')).toBe('2026-07-14T17:30:00.000Z');
  });

  it('is posted at 18:30 UK today while that is still at least 15 minutes away, and tomorrow after that', () => {
    expect(extraSlot(WEEK, 5, new Date('2026-11-19T14:00:00Z'))).toEqual({ rank: 5, day: 3, tier: 'Mid', time: '18:30' });
    expect(extraSlot(WEEK, 5, new Date('2026-11-19T18:20:00Z')).day).toBe(4);
    expect(extraSlot(WEEK, 6, new Date('2026-11-19T20:00:00Z')).day).toBe(4);
  });

  it('never goes past Sunday', () => {
    expect(extraSlot(WEEK, 5, new Date('2026-11-22T19:00:00Z')).day).toBe(6);
    expect(extraSlot(WEEK, 5, new Date('2026-12-01T10:00:00Z')).day).toBe(6);
  });

  it('is picked by the analysis: the best quality reel well above the median that the week is not using yet', () => {
    const plan = pickWeek(data(base(), rows), WEEK);
    const taken = new Set(plan.picks.map((p) => p.videoId));
    const first = pickExtra(plan, taken, '2026-11-19')!;
    expect(first.reel.code).toBe('C'); // A, B, D and E are on the plan; C is the best of what is left above the Mid line
    taken.add(first.videoId);
    expect(pickExtra(plan, taken, '2026-11-19')!.reel.code).toBe('F'); // nothing left above the line: the one with the most views
  });

  it('says so when no reel is left', () => {
    const plan = pickWeek(data(base(), rows), WEEK);
    expect(pickExtra(plan, new Set(plan.candidates.map((c) => c.videoId)), '2026-11-19')).toBeUndefined();
  });

  it('does not offer a reel that is still resting on that day', () => {
    const r = [...base(), reel('M', 29500, 30)];
    const used = [asg('M', 'Done', '2026-10-19', '2026-10-24T18:00:00.000+00:00')]; // rests until 21 Nov
    const plan = pickWeek(data(r, used), WEEK);
    const taken = new Set(plan.picks.map((p) => p.videoId));
    expect(pickExtra(plan, taken, '2026-11-19')!.reel.code).not.toBe('M');
  });
});

describe('pickWeek', () => {
  it('fills 2 Top, 1 Mid, 1 Weak on Tue, Thu, Sat, Sun at 18:00 UK', () => {
    const plan = pickWeek(data(base(), rows), WEEK);
    expect(plan.picks.map((p) => p.tier)).toEqual(['Top', 'Top', 'Mid', 'Weak']);
    expect(plan.picks.map((p) => p.reel.code)).toEqual(['A', 'B', 'D', 'E']);
    expect(plan.picks.map((p) => p.rank)).toEqual([1, 2, 3, 4]);
    expect(plan.picks.map((p) => p.post)).toEqual(['2026-11-17T18:00:00.000Z', '2026-11-19T18:00:00.000Z', '2026-11-21T18:00:00.000Z', '2026-11-22T18:00:00.000Z']);
  });

  it('skips a reel used less than 4 weeks before the slot, an avoided keyword, a short video and an active row elsewhere', () => {
    const codes = pickWeek(data(base(), rows), WEEK).candidates.map((c) => c.reel.code);
    for (const gone of ['G', 'H', 'I', 'J', 'K']) expect(codes).not.toContain(gone);
  });

  it('lets a reel back in once 4 weeks have passed by that slot', () => {
    const r = [...base(), reel('M', 29000, 30)];
    const used = [asg('M', 'Done', '2026-10-19', '2026-10-24T18:00:00.000+00:00')]; // 24 Oct + 28 d = 21 Nov
    const plan = pickWeek(data(r, used), WEEK);
    const m = plan.candidates.find((c) => c.reel.code === 'M')!;
    expect(m.eligibleFrom).toBe('2026-11-21');
    expect(plan.picks.map((p) => p.reel.code)).not.toContain('M'); // top 2 by views at Tue/Thu are still A and B
  });

  it("ignores this week's own Change rows, so re-planning the same week works", () => {
    const own = [rows[0]!, rows[1]!, asg('K', 'Change', WEEK, '2026-11-22T18:00:00.000Z')];
    const plan = pickWeek(data(base(), own), WEEK);
    expect(plan.picks[3]!.reel.code).toBe('K'); // K has the best retention among the weak-views reels
    expect(plan.candidates.map((c) => c.reel.code)).toContain('K');
  });

  it('keeps Mid for reels well above the median, not for a weak reel that merely scores well', () => {
    // N: 7K views (just above the 5.5K median) with a superb watch time and engagement but poor retention.
    const n = reel('N', 7000, 45, { avgWatchTimeS: 90, shares: 400, saved: 400 });
    const plan = pickWeek(data([...base(), n], rows), WEEK);
    expect(plan.picks[2]!.reel.code).toBe('D');
  });

  it('never picks the same reel twice and leaves a slot empty when the pool is short', () => {
    const small = pickWeek(data([reel('A', 30000, 30), reel('B', 25000, 35), ...fillers]), WEEK);
    expect(small.picks.map((p) => p.reel.code)).toEqual(['A', 'B']);
    expect(small.picks.map((p) => p.rank)).toEqual([1, 2]);
  });

  it('writes a Why picked line with the numbers, a title and a New hook action', () => {
    const [first] = pickWeek(data(base(), rows), WEEK).picks;
    expect(first!.why).toBe('Top. Views 30.0K (account median 5.5K), 3 s retention 70.0% (skip rate 30.0%), average watch time 30 s of 70 s. Source A. Instagram numbers as of 9 Nov.');
    expect(first!.title).toBe('Caption A — 30.0K (37w)');
    expect(first!.rebuildActions).toEqual(['New hook']);
  });

  it('says in plain English why a Weak reel was picked and when it was last used, in UK date style', () => {
    const used = [asg('E', 'Done', '2026-09-28', '2026-10-24T18:00:00.000Z')];
    const weak = pickWeek(data(base(), [...rows, ...used]), WEEK).picks[3]!;
    expect(weak.reel.code).toBe('E');
    expect(weak.why).toContain('Weak. Views 5.0K (account median 5.5K)');
    expect(weak.why).toContain('The hook is the fix.');
    expect(weak.why).toContain('Last used 24 Oct 2026.');
    expect(weak.why).not.toMatch(/Bagus|Sedeng|Kurang|akun|durasi|Sumber|Terakhir/);
  });

  it('judges a week only against the reels posted before it, so the medians change with the date', () => {
    const early = [1000, 2000, 3000, 4000, 5000].map((v, i) => reel(`EARLY${i}`, v, 30 + i));
    const late = [100000, 110000, 120000, 130000, 140000].map((v, i) => reel(`LATE${i}`, v, 20, { publishedAt: '2026-11-10T10:00:00.000+00:00' }));
    const d = data([...early, ...late]);
    const before = pickWeek(d, '2026-11-02'); // only the 5 early reels existed
    const after = pickWeek(d, '2026-11-16'); // all 10
    expect(before.knownCount).toBe(5);
    expect(before.medianViews).toBe(3000);
    expect(before.medianRetention).toBe(68); // 100 - median skip rate 32
    expect(after.knownCount).toBe(10);
    expect(after.medianViews).toBe(52500);
    expect(after.medianRetention).not.toBe(before.medianRetention);
  });

  it('never offers a reel that was posted after the week being planned', () => {
    const late = reel('LATE', 90000, 20, { publishedAt: '2026-11-10T10:00:00.000+00:00' });
    const plan = pickWeek(data([late, ...base()]), '2026-11-02');
    expect(plan.candidates.map((c) => c.reel.code)).not.toContain('LATE');
  });

  it('reports the median views, the pool size and unmatched rows', () => {
    const plan = pickWeek(data(base(), [...rows, asg('', 'Done', '2026-11-02', '2026-11-04T18:00:00Z', { sourceCodes: [], title: 'Mystery — 1.2K (4w)' })]), WEEK);
    expect(plan.medianViews).toBe(5500);
    expect(plan.poolSize).toBe(plan.candidates.length);
    expect(plan.unmatched).toBe(1);
  });
});
