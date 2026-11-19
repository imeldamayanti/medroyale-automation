import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type { Video } from '@mr/contracts';
import { Banner, Button, Card, EmptyState, Icon, InfoTip, StatusChip, SummaryCard, type IconName, type Tone } from '../components/ui';
import type { PlanLoad } from '../data/planApi';
import type { TrialInput } from '../data/DataSource';
import { useCurrentUser, useData } from '../data/DataProvider';
import { usePlanSource } from '../data/planSource';
import { RefreshNumbers } from '../features/plan/RefreshNumbers';
import { checkHook, draftHooks, MAX_WORDS, sourceFacts, usedHooks, wordCount } from '../features/plan/hooks';
import { addDays, baseTitle, EXTRA_FIRST_RANK, extraSlot, makePick, MAX_RANK, pickExtra, pickWeek, SLOTS, slotPost, weekStartOf, type Pick, type Slot, type Tier } from '../features/plan/plan';
import type { Assignment, SourceReel } from '../features/plan/types';
import { compact } from '../lib/format';
import { postTimeLines, weekRange } from '../lib/time';
import { videoHref } from '../lib/videoHref';

const TIER: Record<Tier, { tone: Tone; icon: IconName; says: string }> = {
  Top: { tone: 'success', icon: 'check', says: 'One of the reels with the most views that can be picked: a proven performer.' },
  Mid: { tone: 'info', icon: 'spark', says: 'Views well above the account median, and the best quality score: retention, watch time, shares and saves.' },
  Weak: { tone: 'warn', icon: 'alert', says: 'Views around the median or below, but the strongest 3 s retention. People who see it stay, so the hook is what needs fixing.' },
};

/** Plain-English definitions shown behind the (i) buttons, for readers who have not seen these terms before. */
const GLOSS = {
  medianViews: "The middle number of views across the reels posted before this week: half got more, half got fewer. Top, Mid and Weak are judged against it. It changes with the week you pick. Views are today's, from the last sync.",
  medianRetention: 'The share of viewers still watching after 3 seconds, as a middle value across the reels posted before this week. It is 100% minus the skip rate Instagram reports.',
  pool: "Reels that pass this week's rules: a full video of at least 25 seconds, not used in the last 4 weeks, not already in the plan and not on the avoid list.",
  synced: 'When the Instagram numbers were last copied in. Reels posted since then are not counted yet.',
  full: 'A Full reel is the whole video with no cuts. Only the hook on screen changes.',
  preview: 'A frame from the reel, so you can see which video it is. Click it to open the reel on Instagram.',
  post: 'When the reel goes live. UK time first, then WITA (UTC+8).',
  video: 'The reel being reused. Open it on Instagram from its code. Generate again swaps it for the next reel that passes the rules.',
  numbers: "Views is total plays. The bar is 3 s retention. Watch time is how long people watched on average, out of the video's length.",
  hook: 'The text on screen in the first 3 seconds. Rules: at most 8 words, a teasing statement rather than a question, and never one already used. Click it to open the editor, where Claude can rewrite it.',
  status: 'Draft: nothing is saved yet, or the hook still waits for approval. Approved: the row is locked and is on the Board, ready to schedule. Unlock sends it back to Draft.',
} as const;

type RowState = { reelId?: string };
type RowPhase = 'draft' | 'approved' | 'scheduled' | 'posted';

const PHASE: Record<RowPhase, { tone: Tone; icon: IconName; label: string }> = {
  draft: { tone: 'neutral', icon: 'edit', label: 'Draft' },
  approved: { tone: 'success', icon: 'check', label: 'Approved' },
  scheduled: { tone: 'info', icon: 'calendar', label: 'Scheduled' },
  posted: { tone: 'success', icon: 'send', label: 'Posted' },
};

const phaseOf = (v: Video | undefined): RowPhase => {
  if (!v || v.status === 'hook_pending') return 'draft';
  if (v.status === 'schedule_pending') return 'approved';
  if (v.status === 'posted' || v.status === 'measured') return 'posted';
  return 'scheduled';
};

/** Trial reels of other weeks, in the shape the picker reads, so a reel already planned on the website rests like one planned in Notion. */
function trialRows(videos: Video[]): Assignment[] {
  return videos.flatMap((v) => {
    if (!v.trial) return [];
    const done = v.status === 'posted' || v.status === 'measured';
    return [{
      id: v.videoId, title: v.episode, phase: done ? 'Done' : 'Change', type: 'Full', rank: v.trial.rank, weekStart: v.trial.weekStart,
      post: v.postAtUk, hook: v.hookText, hookChoices: '', whyPicked: v.trial.why, postedUrl: v.permalink ?? '', note: '', sourceCodes: [v.trial.reelCode],
    }];
  });
}

const plannedSlot = (rank: number): Slot => SLOTS.find((s) => s.rank === rank)!;
const shortDate = (iso: string) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }).format(new Date(iso)) : '—');

/** A frame of the reel from the engine (Instagram's thumbnail or a frame of the source video); a plain note when it has none. */
function Thumb({ reel }: { reel: SourceReel }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="thumb-none">No preview</span>;
  const img = (
    <img className="thumb" src={`/api/thumb/${reel.id}?code=${encodeURIComponent(reel.code)}`} alt={`Frame from reel ${reel.code || reel.id}`} loading="lazy" onError={() => setFailed(true)} />
  );
  return reel.permalink ? <a href={reel.permalink} target="_blank" rel="noreferrer">{img}</a> : img;
}

/** Weekly plan: pick the week's 4 reels from the Instagram numbers and draft a hook for each. Each row is approved here and becomes a trial reel on the Board. */
export function PlanPage({ initialWeek, now }: { initialWeek?: string; now?: Date }) {
  const source = usePlanSource();
  const data = useData();
  const { user } = useCurrentUser();
  const nav = useNavigate();
  const [loaded, setLoaded] = useState<PlanLoad | null>(null);
  const [videos, setVideos] = useState<Video[] | null>(null);
  /** The flow runs one week at a time: this week's content is picked, checked, edited, exported and uploaded. */
  const weekStart = useMemo(() => initialWeek ?? weekStartOf(new Date()), [initialWeek]);
  const [state, setState] = useState<Record<string, RowState>>({});
  /** Extra videos added with "Add a video" that are not saved yet (rank 5 and up). A saved extra comes back from its trial reel. */
  const [extras, setExtras] = useState<number[]>([]);
  const clock = useMemo(() => now ?? new Date(), [now]);
  /** The planned four keep their day; an extra goes out today at 18:30 UK while that is still ahead, else the next day. */
  const slotFor = useCallback((rank: number): Slot => (rank >= EXTRA_FIRST_RANK ? extraSlot(weekStart, rank, clock) : plannedSlot(rank)), [weekStart, clock]);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Bumped after "Refresh from Instagram" so the plan, the videos and the cached numbers are read again. */
  const [reloads, setReloads] = useState(0);
  const reloadAll = useCallback(() => {
    data.refreshNumbers?.();
    setReloads((n) => n + 1);
  }, [data]);

  useEffect(() => {
    let live = true;
    void source.load().then((l) => live && setLoaded(l));
    void data.listVideos().then((v) => live && setVideos(v));
    return () => {
      live = false;
    };
  }, [source, data, reloads]);

  const trials = useMemo(() => (videos ?? []).filter((v) => v.trial), [videos]);
  /** Notion rows plus the website's own trial reels: both count as "used" for resting reels and repeated hooks. */
  const planData = useMemo(() => (loaded ? { ...loaded.data, assignments: [...loaded.data.assignments, ...trialRows(trials)] } : null), [loaded, trials]);
  const plan = useMemo(() => (planData ? pickWeek(planData, weekStart) : null), [planData, weekStart]);

  const view = useMemo(() => {
    if (!plan || !planData || !videos) return null;
    const used = usedHooks(planData.assignments.filter((a) => a.weekStart !== weekStart));
    const saved = new Map(trials.filter((v) => v.trial!.weekStart === weekStart).map((v) => [v.trial!.rank, v]));
    const picks: Pick[] = plan.picks.map((p) => {
      const reelId = saved.get(p.rank)?.trial!.reelId ?? state[`${weekStart}:${p.rank}`]?.reelId;
      const cand = reelId ? plan.candidates.find((c) => c.reel.id === reelId) : undefined;
      return cand ? makePick(weekStart, slotFor(p.rank), cand, plan.medianViews, planData.syncedAt) : p;
    });
    // Extra videos (rank 5 and up): the saved ones, then the ones just added. The analysis picks each from what the week is not using.
    const extraRanks = [...new Set([...saved.keys()].filter((r) => r >= EXTRA_FIRST_RANK).concat(extras))].sort((a, b) => a - b);
    const takenIds = new Set(picks.map((p) => p.videoId));
    for (const rank of extraRanks) {
      const slot = slotFor(rank);
      const reelId = saved.get(rank)?.trial!.reelId ?? state[`${weekStart}:${rank}`]?.reelId;
      const cand = (reelId ? plan.candidates.find((c) => c.reel.id === reelId) : undefined) ?? pickExtra(plan, takenIds, addDays(weekStart, slot.day));
      if (!cand) continue;
      takenIds.add(cand.videoId);
      picks.push(makePick(weekStart, slot, cand, plan.medianViews, planData.syncedAt));
    }
    // A saved row shows the time it is really scheduled for: the schedule step can change it.
    for (const [i, p] of picks.entries()) {
      const v = saved.get(p.rank);
      if (v) picks[i] = { ...p, post: v.postAtUk };
    }
    const taken: string[] = [];
    const base = picks.map((pick) => {
      const video = saved.get(pick.rank);
      const drafts = draftHooks(sourceFacts(pick.reel), [...used, ...taken], undefined, 4, pick.rank - 1);
      const hook = video ? video.hookText : drafts[0] ?? '';
      taken.push(hook);
      return { pick, video, drafts, hook };
    });
    const rows = base.map((b, i) => ({ ...b, phase: phaseOf(b.video), issues: checkHook(b.hook, [...used, ...base.filter((_, j) => j !== i).map((o) => o.hook)]) }));
    return { rows };
  }, [plan, planData, videos, trials, state, extras, slotFor, weekStart]);

  if (!loaded || !plan || !view) {
    return (
      <div className="stack" style={{ gap: 24 }}>
        <h1 className="sr-only">Weekly plan</h1>
        <Card aria-live="polite"><p className="small muted">Reading the reels…</p></Card>
      </div>
    );
  }

  const { rows } = view;
  const live = loaded.live;
  type Row = (typeof rows)[number];

  const inputFor = (pick: Pick, drafts: string[]): TrialInput => ({
    trial: { weekStart, rank: pick.rank, reelId: pick.reel.id, reelCode: pick.reel.code, permalink: pick.reel.permalink || undefined, tier: pick.tier, why: pick.why },
    episode: pick.title,
    postAtUk: pick.post,
    hooks: drafts.map((text) => ({ text, reason: 'Draft from the hook rules: rank contrast or stage, a teasing statement.' })),
    durationS: pick.reel.durationS ?? undefined,
    poster: `/api/thumb/${pick.reel.id}?code=${encodeURIComponent(pick.reel.code)}`,
  });

  /** One action at a time per page; the list of videos is read again after it, so every row shows what is saved. */
  const act = async (rank: number, fn: () => Promise<unknown>) => {
    if (busy !== null) return;
    setBusy(rank);
    setError(null);
    try {
      await fn();
      setVideos(await data.listVideos());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };
  /** The row's trial reel, made on first use: a row that nobody touched is only a suggestion. */
  const ensure = async (r: Row): Promise<Video> => {
    if (r.video) return r.video;
    if (!user) throw new Error('Pick who you are first (top right).');
    return data.createTrialVideo({ ...inputFor(r.pick, r.drafts), by: user });
  };

  const editHook = (r: Row) => act(r.pick.rank, async () => nav(`/videos/${(await ensure(r)).videoId}/hook`));
  const approve = (r: Row) =>
    act(r.pick.rank, async () => {
      if (!user) throw new Error('Pick who you are first (top right).');
      const v = await ensure(r);
      await data.approve(v.videoId, user, 'hook_pending');
    });
  const reopen = (r: Row) => act(r.pick.rank, () => data.revise(r.video!.videoId, 'hook'));
  /** The next reel that passes the rules for this slot; the system picks, nobody chooses from a list. */
  const nextReel = (r: Row) => {
    const day = addDays(weekStart, slotFor(r.pick.rank).day);
    const taken = new Set(rows.filter((o) => o.pick.rank !== r.pick.rank).map((o) => o.pick.videoId));
    const open = plan.candidates.filter((c) => c.eligibleFrom <= day && !taken.has(c.videoId));
    // An extra goes by the analysis (best quality first); the planned slots keep their own order (most views first).
    const options = r.pick.rank >= EXTRA_FIRST_RANK ? [...open].sort((a, b) => b.score - a.score) : open;
    const at = options.findIndex((c) => c.reel.id === r.pick.reel.id);
    const next = options[(at + 1) % Math.max(1, options.length)];
    return next && next.reel.id !== r.pick.reel.id ? next : null;
  };
  const regenerate = (r: Row) => {
    const next = nextReel(r);
    if (!next) return;
    if (!r.video) {
      setState((s) => ({ ...s, [`${weekStart}:${r.pick.rank}`]: { reelId: next.reel.id } }));
      return;
    }
    const pick = makePick(weekStart, slotFor(r.pick.rank), next, plan.medianViews, loaded.data.syncedAt);
    const others = rows.filter((o) => o.pick.rank !== r.pick.rank).map((o) => o.hook);
    const used = usedHooks((planData?.assignments ?? []).filter((a) => a.weekStart !== weekStart));
    void act(r.pick.rank, () => data.retargetTrial(r.video!.videoId, inputFor(pick, draftHooks(sourceFacts(next.reel), [...used, ...others], undefined, 4, r.pick.rank - 1))));
  };

  const approvedCount = rows.filter((r) => r.phase !== 'draft').length;
  /** "Add a video": the next extra rank, and whether the analysis still has a reel for it. */
  const nextRank = Math.max(EXTRA_FIRST_RANK - 1, ...rows.map((r) => r.pick.rank)) + 1;
  const nextSlot = slotFor(nextRank);
  const canAdd = nextRank <= MAX_RANK && pickExtra(plan, new Set(rows.map((r) => r.pick.videoId)), addDays(weekStart, nextSlot.day)) !== undefined;
  const addExtra = () => setExtras((e) => [...e, nextRank]);

  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Weekly plan</h1>
      <div className="page-head">
        <h2>Weekly plan</h2>
        <span className="mpill"><Icon name="calendar" size={18} />{weekRange(weekStart)}</span>
        <span className="sp" />
        <span className="small muted">4 Full reels<InfoTip term="Full reels" align="right">{GLOSS.full}</InfoTip>, posted 18:00 UK. Approve each row; approved rows go to the Board.</span>
      </div>

      {live ? (
        <div className="sync-row">
          <p className="small muted"><Icon name="check-circle" size={16} /> Instagram numbers synced {shortDate(loaded.data.syncedAt)}. Approved rows are saved here and show on the Board.</p>
          <RefreshNumbers source={source} onDone={reloadAll} />
        </div>
      ) : (
        <Banner tone="warn" title="Sample data">
          {loaded.note} The numbers are real (synced {shortDate(loaded.data.syncedAt)}) but the list is partial, so check the rows before you approve them.
        </Banner>
      )}

      <div className="grid-4">
        <SummaryCard
          data-testid="tile-median-views"
          icon="eye"
          label="Median views"
          value={compact(Math.round(plan.medianViews))}
          info={<InfoTip term="Median views" align="right">{GLOSS.medianViews}</InfoTip>}
          footer={`${plan.knownCount} reels posted before this week`}
        />
        <SummaryCard
          icon="clock"
          label="Median 3 s retention"
          value={plan.medianRetention.toFixed(1)}
          unit="%"
          info={<InfoTip term="Median 3 s retention" align="right">{GLOSS.medianRetention}</InfoTip>}
          footer={`${plan.knownCount} reels posted before this week`}
        />
        <SummaryCard icon="video" label="Reels that can be picked" value={plan.poolSize} info={<InfoTip term="Reels that can be picked" align="right">{GLOSS.pool}</InfoTip>} />
        <SummaryCard
          icon="calendar"
          label="Numbers synced"
          value={shortDate(loaded.data.syncedAt)}
          info={<InfoTip term="Numbers synced" align="right">{GLOSS.synced}</InfoTip>}
          footer={plan.unmatched > 0 ? `${plan.unmatched} older plan rows could not be matched to a reel, so a reel they used may look free.` : undefined}
        />
      </div>

      <div className="stack" style={{ gap: 12 }}>
        <div className="row sb">
          <h2>This week</h2>
          <span className="small muted tn">{approvedCount} of {rows.length} approved</span>
        </div>
        {error && <Banner tone="error" role="alert">{error}</Banner>}
        {rows.length === 0 ? (
          <EmptyState>No reel qualifies for this week. Every reel is resting, too short or avoided.</EmptyState>
        ) : (
          <Card flush>
            <div className="tbl-wrap">
              <table className="table plan-table" aria-label="Plan for the week">
                <colgroup>
                  <col className="c-preview" />
                  <col className="c-post" />
                  <col className="c-video" />
                  <col className="c-numbers" />
                  <col className="c-status" />
                </colgroup>
                <thead>
                  <tr>
                    <th>Preview<InfoTip term="Preview">{GLOSS.preview}</InfoTip></th>
                    <th>Post, UK then WITA<InfoTip term="Post time">{GLOSS.post}</InfoTip></th>
                    <th>Video<InfoTip term="Video">{GLOSS.video}</InfoTip></th>
                    <th>Numbers<InfoTip term="Numbers">{GLOSS.numbers}</InfoTip></th>
                    <th>Status<InfoTip term="Status" align="right">{GLOSS.status}</InfoTip></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const { pick, issues, hook, phase, video } = r;
                    const t = TIER[pick.tier];
                    const ph = PHASE[phase];
                    const locked = phase !== 'draft';
                    const lines = postTimeLines(pick.post);
                    const rowBusy = busy === pick.rank;
                    const canSwap = !locked && nextReel(r) !== null;
                    // A row that already has a video opens that video (details, MP4 download) when clicked anywhere.
                    const href = video ? videoHref(video) : null;
                    const classes = [locked ? 'plan-locked' : '', href ? 'plan-open' : ''].filter(Boolean).join(' ') || undefined;
                    return (
                      <tr
                        key={pick.rank}
                        className={classes}
                        aria-label={`Rank ${pick.rank}, ${ph.label}`}
                        onClick={href ? (e) => { if (!(e.target as HTMLElement).closest('a, button')) nav(href); } : undefined}
                      >
                        <td><Thumb key={pick.reel.id} reel={pick.reel} /></td>
                        <td>
                          <div className="b6 small">{lines.date}</div>
                          <div className="cap muted tn">{lines.times}</div>
                          <div className="cap muted">Rank {pick.rank}</div>
                        </td>
                        <td>
                          <div className="plan-cell">
                            <div className="row g8 nowrap">
                              <StatusChip tone={t.tone} icon={t.icon}>{pick.tier}</StatusChip>
                              <InfoTip term={pick.tier}>{t.says}</InfoTip>
                            </div>
                            {href ? (
                              <Link to={href} className="small b6 plan-title plan-title-link">{baseTitle(pick.reel)}</Link>
                            ) : (
                              <span className="small b6 plan-title">{baseTitle(pick.reel)}</span>
                            )}
                            <span className="cap muted plan-code">
                              {pick.reel.permalink ? <a href={pick.reel.permalink} target="_blank" rel="noreferrer">{pick.reel.code || 'Open on Instagram'}</a> : pick.reel.code}
                              {pick.lastUsedByPlan ? ` · last used ${pick.lastUsedByPlan}` : ''}
                            </span>
                            {!locked && (
                              <Button variant="ghost" size="sm" icon={<Icon name="redo" size={16} />} aria-label={`Generate another video for rank ${pick.rank}`} onClick={() => regenerate(r)} disabled={!canSwap || busy !== null}>
                                Generate again
                              </Button>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="b6 tn">{compact(pick.reel.views)} views</div>
                          <div className="row nowrap" style={{ marginTop: 4 }}>
                            <div className="bar-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, pick.retention3s)}%` }} /></div>
                            <span className="tn b6">{pick.retention3s.toFixed(1)}%</span>
                          </div>
                          <div className="cap muted tn">
                            {pick.reel.avgWatchTimeS !== null ? `${Math.round(pick.reel.avgWatchTimeS)} s watched` : '—'}
                            {pick.reel.durationS !== null ? ` of ${Math.round(pick.reel.durationS)} s` : ''}
                          </div>
                        </td>
                        <td>
                          <div className="plan-cell plan-actions">
                            <div className="row g8 nowrap">
                              <StatusChip tone={ph.tone} icon={ph.icon}>{ph.label}</StatusChip>
                              {locked && <span className="locked-chip"><Icon name="lock" size={14} /> Locked</span>}
                            </div>
                            {!locked ? (
                              <>
                                <Button size="sm" icon={<Icon name="check" size={16} />} aria-label={`Approve rank ${pick.rank}`} onClick={() => approve(r)} loading={rowBusy} disabled={issues.length > 0 || !hook.trim() || busy !== null}>Approve</Button>
                                <Button variant="secondary" size="sm" icon={<Icon name="edit" size={16} />} aria-label={`Edit hook for rank ${pick.rank}`} onClick={() => editHook(r)} disabled={busy !== null}>Edit hook</Button>
                                {issues.map((i) => <span key={i} className="hint hint-bad"><Icon name="alert" size={16} />{i}</span>)}
                              </>
                            ) : (
                              <>
                                {phase === 'approved' && video && (
                                  <Button size="sm" icon={<Icon name="calendar" size={16} />} onClick={() => nav(`/videos/${video.videoId}/schedule`)}>Schedule</Button>
                                )}
                                {phase === 'approved' && (
                                  <Button variant="secondary" size="sm" aria-label={`Unlock rank ${pick.rank}`} onClick={() => reopen(r)} loading={rowBusy} disabled={busy !== null}>Unlock</Button>
                                )}
                                {video?.permalink && <a className="small" href={video.permalink} target="_blank" rel="noreferrer">Open on Instagram</a>}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="plan-add">
                    <td colSpan={5}>
                      <div className="row g8" style={{ flexWrap: 'wrap' }}>
                        <Button variant="secondary" size="sm" icon={<Icon name="plus" size={16} />} onClick={addExtra} disabled={!canAdd || busy !== null}>Add a video</Button>
                        <span className="cap muted">
                          {canAdd
                            ? `The analysis picks the best reel that is left. It is posted ${postTimeLines(slotPost(weekStart, nextSlot.day, nextSlot.time)).date} at ${nextSlot.time ?? '18:00'} UK; change the time in the schedule step.`
                            : 'No more reels to add: every reel that passes the rules is already on the plan.'}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        )}
        <p className="cap muted">Rules: Full videos only, a reel rests 4 weeks after its last use, and Nigeria, QMUL, PAX promos and videos under 25 s are skipped. Hooks: at most 8 words, a teasing statement, never one already used.</p>
      </div>
    </div>
  );
}
