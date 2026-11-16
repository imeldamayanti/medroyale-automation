import { useEffect, useMemo, useState } from 'react';
import { Banner, Button, Card, CardHeader, EmptyState, Icon, StatusChip, SummaryCard, type IconName, type Tone } from '../components/ui';
import type { PlanLoad } from '../data/planApi';
import { usePlanSource } from '../data/planSource';
import { checkHook, draftHooks, MAX_WORDS, sourceFacts, usedHooks, wordCount } from '../features/plan/hooks';
import { addDays, baseTitle, makePick, pickWeek, SLOTS, weekStartOf, type Pick, type Tier } from '../features/plan/plan';
import type { PlanResult, PlanRow } from '../features/plan/types';
import { compact } from '../lib/format';
import { postTimeLines, weekRange } from '../lib/time';

const TIER: Record<Tier, { tone: Tone; icon: IconName }> = {
  Bagus: { tone: 'success', icon: 'check' },
  Sedeng: { tone: 'info', icon: 'spark' },
  Kurang: { tone: 'warn', icon: 'alert' },
};

const RESULT: Record<PlanResult['action'], { tone: Tone; icon: IconName; label: string }> = {
  created: { tone: 'success', icon: 'check', label: 'Created' },
  updated: { tone: 'info', icon: 'edit', label: 'Updated' },
  skipped: { tone: 'warn', icon: 'alert', label: 'Skipped' },
};

type RowState = { reelId?: string; ranks?: string; hook?: string; draft?: number };

const slotOf = (rank: number) => SLOTS.find((s) => s.rank === rank)!;
const shortDate = (iso: string) => (iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' }).format(new Date(iso)) : '—');
const notionUrl = (pageId: string) => `https://www.notion.so/${pageId.replace(/-/g, '')}`;

/** Weekly plan: pick the week's 4 reels from the Instagram numbers, draft a hook for each, check the hook rules, then write the rows to Notion. */
export function PlanPage({ initialWeek }: { initialWeek?: string }) {
  const source = usePlanSource();
  const [loaded, setLoaded] = useState<PlanLoad | null>(null);
  const [weekStart, setWeekStart] = useState(() => initialWeek ?? weekStartOf(new Date()));
  const [state, setState] = useState<Record<string, RowState>>({});
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PlanResult[] | null>(null);

  useEffect(() => {
    let live = true;
    void source.load().then((l) => live && setLoaded(l));
    return () => {
      live = false;
    };
  }, [source]);

  const plan = useMemo(() => (loaded ? pickWeek(loaded.data, weekStart) : null), [loaded, weekStart]);

  const view = useMemo(() => {
    if (!plan || !loaded) return null;
    const key = (rank: number) => `${weekStart}:${rank}`;
    // Rows of this week are ours: their hooks must not count as "already used" when the plan is redone.
    const used = usedHooks(loaded.data.assignments.filter((a) => a.weekStart !== weekStart));
    const picks: Pick[] = plan.picks.map((p) => {
      const cand = state[key(p.rank)]?.reelId ? plan.candidates.find((c) => c.reel.id === state[key(p.rank)]!.reelId) : undefined;
      return cand ? makePick(weekStart, slotOf(p.rank), cand, plan.medianViews, loaded.data.syncedAt) : p;
    });
    const taken: string[] = [];
    const base = picks.map((pick) => {
      const st = state[key(pick.rank)];
      const drafts = draftHooks(sourceFacts(pick.reel), [...used, ...taken], st?.ranks, 4);
      const hook = st?.hook ?? drafts[(st?.draft ?? 0) % Math.max(1, drafts.length)] ?? '';
      taken.push(hook);
      return { pick, st, drafts, hook };
    });
    const rows = base.map((b, i) => ({ ...b, issues: checkHook(b.hook, [...used, ...base.filter((_, j) => j !== i).map((o) => o.hook)]) }));
    return { rows };
  }, [plan, loaded, state, weekStart]);

  const key = (rank: number) => `${weekStart}:${rank}`;
  const patch = (rank: number, p: RowState) => setState((s) => ({ ...s, [key(rank)]: { ...s[key(rank)], ...p } }));
  const resetWrite = () => {
    setConfirming(false);
    setError(null);
    setResults(null);
  };
  const goWeek = (delta: number) => {
    setWeekStart((w) => addDays(w, delta));
    resetWrite();
  };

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
  const canWrite = live && rows.length > 0 && rows.every((r) => r.issues.length === 0);

  const toPlanRows = (): PlanRow[] =>
    rows.map(({ pick, hook, drafts }) => ({
      rank: pick.rank,
      title: pick.title,
      type: 'Full',
      weekStart,
      post: pick.post,
      hook,
      hookChoices: [`not tested, new (chosen) | ${hook}`, ...drafts.filter((d) => d !== hook).slice(0, 2).map((d) => `not tested, new | ${d}`)].join('\n'),
      whyPicked: pick.why,
      rebuildActions: pick.rebuildActions,
    }));

  const write = async () => {
    setBusy(true);
    setError(null);
    try {
      setResults(await source.write(toPlanRows()));
      setConfirming(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Weekly plan</h1>
      <div className="page-head">
        <h2>Weekly plan</h2>
        <span className="mpill"><Icon name="calendar" size={18} />{weekRange(weekStart)}</span>
        <Button variant="secondary" size="sm" onClick={() => goWeek(-7)}>Previous week</Button>
        <Button variant="secondary" size="sm" onClick={() => goWeek(7)}>Next week</Button>
        <span className="sp" />
        <span className="small muted">4 Full reels, posted 18:00 UK. Hooks are drafts: edit them.</span>
      </div>

      {live ? (
        <p className="small muted"><Icon name="check-circle" size={16} /> Notion connected. Instagram numbers synced {shortDate(loaded.data.syncedAt)}.</p>
      ) : (
        <Banner tone="warn" title="Sample data">
          {loaded.note} The numbers are real (synced {shortDate(loaded.data.syncedAt)}) but the list is partial, and nothing can be written to Notion until it is connected.
        </Banner>
      )}

      <div className="grid-4">
        <SummaryCard icon="eye" label="Median views" value={compact(Math.round(plan.medianViews))} />
        <SummaryCard icon="clock" label="Median 3 s retention" value={plan.medianRetention.toFixed(1)} unit="%" />
        <SummaryCard icon="video" label="Reels that can be picked" value={plan.poolSize} />
        <SummaryCard icon="calendar" label="Numbers synced" value={shortDate(loaded.data.syncedAt)} footer={plan.unmatched > 0 ? `${plan.unmatched} older plan rows could not be matched to a reel` : undefined} />
      </div>

      <div className="stack" style={{ gap: 12 }}>
        <h2>This week</h2>
        {rows.length === 0 ? (
          <EmptyState>No reel qualifies for this week. Every reel is resting, too short or avoided.</EmptyState>
        ) : (
          <Card flush>
            <div className="tbl-wrap">
              <table className="table plan-table" aria-label="Plan for the week">
                <thead>
                  <tr><th>Post, UK then WITA</th><th>Video</th><th>Numbers</th><th>Hook</th><th>Ranks on screen</th></tr>
                </thead>
                <tbody>
                  {rows.map(({ pick, issues, hook, st }) => {
                    const t = TIER[pick.tier];
                    const lines = postTimeLines(pick.post);
                    const day = addDays(weekStart, slotOf(pick.rank).day);
                    const taken = new Set(rows.filter((r) => r.pick.rank !== pick.rank).map((r) => r.pick.reel.id));
                    const options = plan.candidates.filter((c) => c.eligibleFrom <= day && !taken.has(c.reel.id));
                    return (
                      <tr key={pick.rank}>
                        <td>
                          <div className="b6 small">{lines.date}</div>
                          <div className="cap muted tn">{lines.times}</div>
                          <div className="cap muted">Rank {pick.rank}</div>
                        </td>
                        <td>
                          <div className="stack" style={{ gap: 8 }}>
                            <StatusChip tone={t.tone} icon={t.icon}>{pick.tier}</StatusChip>
                            <select className="field field-md plan-video" aria-label={`Video for rank ${pick.rank}`} value={pick.reel.id} onChange={(e) => patch(pick.rank, { reelId: e.target.value, ranks: '', hook: undefined, draft: 0 })}>
                              {options.map((c) => (
                                <option key={c.reel.id} value={c.reel.id}>{`${baseTitle(c.reel).slice(0, 48)} · ${compact(c.reel.views)} · ${c.retention3s.toFixed(0)}%`}</option>
                              ))}
                            </select>
                            <span className="cap muted">
                              {pick.reel.permalink ? <a href={pick.reel.permalink} target="_blank" rel="noreferrer">{pick.reel.code || 'Open on Instagram'}</a> : pick.reel.code}
                              {pick.lastUsedByPlan ? ` · last used ${pick.lastUsedByPlan}` : ''}
                            </span>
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
                        <td className="plan-hook">
                          <div className="row nowrap" style={{ alignItems: 'flex-start' }}>
                            <textarea className="field" rows={3} aria-label={`Hook for rank ${pick.rank}`} value={hook} onChange={(e) => patch(pick.rank, { hook: e.target.value })} />
                            <Button variant="ghost" size="sm" aria-label={`Another hook for rank ${pick.rank}`} onClick={() => patch(pick.rank, { hook: undefined, draft: (st?.draft ?? 0) + 1 })}>Another</Button>
                          </div>
                          <div className="plan-hook-meta">
                            <span className={`cap tn${wordCount(hook) > MAX_WORDS ? ' bad-ink' : ' muted'}`}>{wordCount(hook)} / {MAX_WORDS} words</span>
                            {issues.length === 0 ? (
                              <span className="hint hint-ok"><Icon name="check" size={16} />Passes the rules</span>
                            ) : (
                              issues.map((i) => <span key={i} className="hint hint-bad"><Icon name="alert" size={16} />{i}</span>)
                            )}
                          </div>
                        </td>
                        <td>
                          <input className="field field-sm" aria-label={`Ranks on screen for rank ${pick.rank}`} placeholder="e.g. F3 vs F3" value={st?.ranks ?? ''} onChange={(e) => patch(pick.rank, { ranks: e.target.value, hook: undefined, draft: 0 })} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
        <p className="cap muted">Rules: Full videos only, a reel rests 4 weeks after its last use, and Nigeria, QMUL, PAX promos and videos under 25 s are skipped. Hooks: at most 8 words, a teasing statement, never one already used.</p>
      </div>

      {error && <Banner tone="error" role="alert">{error}</Banner>}

      {results ? (
        <Card>
          <CardHeader title="Notion result" right={<StatusChip tone="success" icon="check">Written</StatusChip>} />
          <div className="tbl-wrap">
            <table className="table" aria-label="Notion result">
              <thead><tr><th>Rank</th><th>Result</th><th>Detail</th><th>Notion</th></tr></thead>
              <tbody>
                {results.map((r) => {
                  const x = RESULT[r.action];
                  return (
                    <tr key={r.rank}>
                      <td className="tn">{r.rank}</td>
                      <td><StatusChip tone={x.tone} icon={x.icon}>{x.label}</StatusChip></td>
                      <td className="small">{r.reason ?? (r.action === 'created' ? 'New row, Phase Change' : 'Row updated, still Phase Change')}</td>
                      <td><a href={notionUrl(r.pageId)} target="_blank" rel="noreferrer">Open in Notion</a></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        rows.length > 0 && (
          <div className="stack" style={{ gap: 12 }}>
            {confirming ? (
              <>
                <Banner tone="warn" title="Write to Notion?">
                  This writes {rows.length} rows as Change for the week of {weekRange(weekStart)}. A row that is already Approved, Done or Upload IG is left alone.
                </Banner>
                <div className="row">
                  <Button onClick={write} loading={busy} icon={<Icon name="upload" />}>Write {rows.length} rows</Button>
                  <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>Cancel</Button>
                </div>
              </>
            ) : (
              <div className="row">
                <Button onClick={() => setConfirming(true)} disabled={!canWrite} icon={<Icon name="upload" />}>Write to Notion</Button>
                {!live && <span className="small muted">Connect Notion first.</span>}
                {live && !canWrite && <span className="small muted">Fix the hooks marked above first.</span>}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
