import type { Reel, Week } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Card, EmptyState, Icon, SummaryCard, Tabs } from '../components/ui';
import { useData } from '../data/DataProvider';
import { compact } from '../lib/format';
import { formatPostTime, isoToUkWall } from '../lib/time';

/** A reel belongs to the week (Mon–Sun, UK calendar days) its UK post date falls in. */
function inWeek(publishedAt: string, weekStart: string): boolean {
  const day = isoToUkWall(publishedAt).slice(0, 10);
  const end = new Date(new Date(`${weekStart}T12:00:00Z`).getTime() + 6 * 86_400_000).toISOString().slice(0, 10);
  return day >= weekStart && day <= end;
}

/** "2026-11-09" → "9 – 15 Nov 2026". */
function weekRange(weekStart: string): string {
  const a = new Date(`${weekStart}T12:00:00Z`);
  if (Number.isNaN(a.getTime())) return weekStart;
  const b = new Date(a.getTime() + 6 * 86_400_000);
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(d);
  return `${fmt(a, { day: 'numeric' })} – ${fmt(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export function RecapPage() {
  const data = useData();
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [reels, setReels] = useState<Reel[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    data.listWeeks().then((w) => {
      const sorted = [...w].sort((a, b) => b.weekStart.localeCompare(a.weekStart));
      setWeeks(sorted);
      setSel((s) => s ?? sorted[0]?.weekStart ?? null);
    });
    data.listReels().then((r) => setReels([...r].sort((a, b) => b.views - a.views)));
  }, [data]);

  const week = weeks.find((w) => w.weekStart === sel);
  const weekReels = reels && week ? reels.filter((r) => inWeek(r.publishedAt, week.weekStart)) : null;
  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Weekly recap</h1>
      <div className="page-head">
        <h2>Week recap</h2>
        {week && <span className="mpill"><Icon name="calendar" size={18} />{weekRange(week.weekStart)}</span>}
        <span className="sp" />
        <span className="small muted">Views and retention come from Instagram.</span>
      </div>
      {weeks.length > 0 && <Tabs label="Weeks" value={sel} onChange={setSel} items={weeks.map((w) => ({ id: w.weekStart, label: `Week of ${w.weekStart}` }))} />}
      {week && (
        <div className="grid-4">
          <SummaryCard data-testid="tile-posts" icon="video" label="Posts" value={week.posts} unit={week.posts === 1 ? 'reel' : 'reels'} />
          <SummaryCard icon="eye" label="Total views" value={compact(week.totalViews)} />
          <SummaryCard icon="clock" label="Median 3 s retention" value={week.medianRetention3s ? week.medianRetention3s.toFixed(1) : '—'} unit={week.medianRetention3s ? '%' : undefined} />
          <SummaryCard icon="spark" label="Best hook" value={<span className="sum-text">{week.bestHook}</span>} />
        </div>
      )}
      <div className="stack" style={{ gap: 12 }}>
        <h2>Reels</h2>
        {weekReels?.length === 0 && <EmptyState>No reels posted this week.</EmptyState>}
        {weekReels && weekReels.length > 0 && <Card flush>
          <div className="tbl-wrap">
            <table className="table">
              <thead>
                <tr><th>Hook</th><th>Posted, UK then WITA</th><th>Views</th><th>3 s retention</th><th>Shares</th><th>Saves</th></tr>
              </thead>
              <tbody>
                {weekReels.map((r) => (
                  <tr key={r.igMediaId}>
                    <td><span className="b6">{r.hookText}</span><div className="cap muted">{r.caption}</div></td>
                    <td className="tn small">{formatPostTime(r.publishedAt)}</td>
                    <td className="tn b6">{compact(r.views)}</td>
                    <td>
                      {r.retention3s !== undefined ? (
                        <div className="row nowrap">
                          <div className="bar-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, r.retention3s)}%` }} /></div>
                          <span className="tn b6">{r.retention3s.toFixed(1)}%</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="tn">{r.shares ?? '—'}</td>
                    <td className="tn">{r.saved ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>}
      </div>
    </div>
  );
}
