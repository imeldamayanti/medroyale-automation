import type { Reel, Week } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Card, EmptyState, SummaryCard, Tabs } from '../components/ui';
import { useData } from '../data/DataProvider';
import { compact } from '../lib/format';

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
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="page-head">
        <h1>Weekly recap</h1>
      </div>
      {weeks.length > 0 && <Tabs label="Weeks" value={sel} onChange={setSel} items={weeks.map((w) => ({ id: w.weekStart, label: `Week of ${w.weekStart}` }))} />}
      {week && (
        <div className="tiles">
          <SummaryCard data-testid="tile-posts" icon="video" label="Posts" value={week.posts} />
          <SummaryCard icon="eye" label="Total views" value={compact(week.totalViews)} />
          <SummaryCard icon="clock" label="Median 3 s retention" value={week.medianRetention3s ? `${week.medianRetention3s.toFixed(1)}%` : '—'} />
          <SummaryCard icon="hook" label="Best hook" value={<span className="sc-text">{week.bestHook}</span>} />
        </div>
      )}
      <Card style={{ overflowX: 'auto' }}>
        <h3 style={{ marginBottom: 8 }}>Reels by views</h3>
        {reels?.length === 0 && <EmptyState>No reels yet.</EmptyState>}
        <table className="table">
          <thead>
            <tr><th>Hook</th><th>Views</th><th>3 s retention</th><th>Shares</th><th>Saves</th></tr>
          </thead>
          <tbody>
            {(reels ?? []).map((r) => (
              <tr key={r.igMediaId}>
                <td>{r.hookText}</td>
                <td>{compact(r.views)}</td>
                <td>{r.retention3s !== undefined ? `${r.retention3s.toFixed(1)}%` : '—'}</td>
                <td>{r.shares ?? '—'}</td>
                <td>{r.saved ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
