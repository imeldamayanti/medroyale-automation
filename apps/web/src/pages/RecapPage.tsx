import type { Reel, Week } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Card, Chip } from '../components/ui';
import { useData } from '../data/DataProvider';
import { compact } from '../lib/format';

export function RecapPage() {
  const data = useData();
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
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
    <div className="stack">
      <h1>Weekly recap</h1>
      <div className="row">
        {weeks.map((w) => (
          <Chip key={w.weekStart} label={`Week of ${w.weekStart}`} selected={w.weekStart === sel} onClick={() => setSel(w.weekStart)} />
        ))}
      </div>
      {week && (
        <div className="tiles">
          <Card data-testid="tile-posts"><div className="label">Posts</div><div className="big">{week.posts}</div></Card>
          <Card><div className="label">Total views</div><div className="big">{compact(week.totalViews)}</div></Card>
          <Card><div className="label">Median 3 s retention</div><div className="big">{week.medianRetention3s ? `${week.medianRetention3s.toFixed(1)}%` : '—'}</div></Card>
          <Card><div className="label">Best hook</div><div style={{ fontWeight: 500, marginTop: 6 }}>{week.bestHook}</div></Card>
        </div>
      )}
      <Card style={{ overflowX: 'auto' }}>
        <h3 style={{ marginBottom: 10 }}>Reels by views</h3>
        <table className="table">
          <thead>
            <tr><th>Hook</th><th>Views</th><th>3 s retention</th><th>Shares</th><th>Saves</th></tr>
          </thead>
          <tbody>
            {reels.map((r) => (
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
