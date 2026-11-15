import type { Video } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AvatarStack, EmptyState, Icon, StatusPill, Tabs } from '../components/ui';
import { useData } from '../data/DataProvider';
import { parsePlayers } from '../lib/players';
import { postTimeLines } from '../lib/time';

const UPCOMING = new Set(['schedule_pending', 'scheduled', 'rendering', 'ready', 'posting']);
const NAME = { aamir: 'Aamir', imelda: 'Imelda' } as const;
const uk = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', ...opts }).format(new Date(iso));
const dayId = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date(iso));

type Day = { id: string; label: string; month: string; items: Video[] };

function groupByDay(videos: Video[]): Day[] {
  const days = new Map<string, Day>();
  for (const v of videos) {
    const id = dayId(v.postAtUk);
    const day = days.get(id) ?? { id, label: uk(v.postAtUk, { weekday: 'short', day: 'numeric', month: 'short' }), month: uk(v.postAtUk, { month: 'long', year: 'numeric' }), items: [] };
    day.items.push(v);
    days.set(id, day);
  }
  return [...days.values()];
}

export function CalendarPage() {
  const data = useData();
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    data.listVideos().then((v) => setVideos(v.filter((x) => UPCOMING.has(x.status)).sort((a, b) => a.postAtUk.localeCompare(b.postAtUk))));
  }, [data]);

  const days = groupByDay(videos ?? []);
  const day = days.find((d) => d.id === sel) ?? days[0];

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="page-head">
        <h1>Calendar</h1>
        <p className="muted small" style={{ margin: 0 }}>Upcoming posts to @medroyaleuk. Times are UK, with WITA for Imelda.</p>
      </div>
      {!videos && <p className="muted">Loading…</p>}
      {videos?.length === 0 && <EmptyState>Nothing scheduled yet.</EmptyState>}
      {day && (
        <section className="card timeline-panel" aria-label="Timeline">
          <div className="row" style={{ gap: 16 }}>
            <h2>Timeline</h2>
            <span className="month-pill"><Icon name="calendar" size={18} />{day.month}</span>
          </div>
          <Tabs label="Days with posts" value={day.id} onChange={setSel} items={days.map((d) => ({ id: d.id, label: d.label, badge: d.items.length }))} />
          <div className="post-list" role="tabpanel" aria-labelledby={`tab-${day.id}`}>
            {day.items.map((v) => {
              const { left, right } = parsePlayers(v.episode);
              const players = [left, right].filter(Boolean);
              const t = postTimeLines(v.postAtUk);
              return (
                <Link key={v.videoId} to={`/videos/${v.videoId}/schedule`} className="post-bar">
                  {players.length > 0 && <AvatarStack names={players} size={34} />}
                  <span className="post-main">
                    <span className="post-hook">{v.hookText}</span>
                    <span className="post-ep">{v.episode}</span>
                  </span>
                  <span className="post-side">
                    <span>{t.times}</span>
                    <span className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                      <StatusPill status={v.status} />
                      <span className="muted">{v.scheduleApprovedBy ? `approved by ${NAME[v.scheduleApprovedBy]}` : 'not approved yet'}</span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
