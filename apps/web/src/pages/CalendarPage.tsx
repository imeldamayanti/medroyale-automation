import type { Video } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Card, StatusPill } from '../components/ui';
import { useData } from '../data/DataProvider';
import { formatPostTime } from '../lib/time';

const UPCOMING = new Set(['schedule_pending', 'scheduled', 'rendering', 'ready', 'posting']);
const dayKey = (iso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));

export function CalendarPage() {
  const data = useData();
  const [videos, setVideos] = useState<Video[] | null>(null);
  useEffect(() => {
    data.listVideos().then((v) => setVideos(v.filter((x) => UPCOMING.has(x.status)).sort((a, b) => a.postAtUk.localeCompare(b.postAtUk))));
  }, [data]);

  const days = new Map<string, Video[]>();
  for (const v of videos ?? []) days.set(dayKey(v.postAtUk), [...(days.get(dayKey(v.postAtUk)) ?? []), v]);

  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <h1>Calendar</h1>
      <p className="muted small">Upcoming posts to @medroyaleuk. Times are UK, with WITA for Imelda.</p>
      {!videos && <p className="muted">Loading…</p>}
      {videos?.length === 0 && <p className="muted">Nothing scheduled yet.</p>}
      {[...days].map(([day, items]) => (
        <section key={day} className="stack" style={{ gap: 8 }}>
          <h3>{day}</h3>
          {items.map((v) => (
            <Link key={v.videoId} to={`/videos/${v.videoId}/schedule`} style={{ textDecoration: 'none' }}>
              <Card className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{v.hookText}</div>
                  <div className="small muted">{v.episode}</div>
                </div>
                <div className="small" style={{ textAlign: 'right' }}>
                  <div>{formatPostTime(v.postAtUk)}</div>
                  <StatusPill status={v.status} />{' '}
                  <span className="muted">{v.scheduleApprovedBy ? `approved by ${v.scheduleApprovedBy === 'aamir' ? 'Aamir' : 'Imelda'}` : 'not approved yet'}</span>
                </div>
              </Card>
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}
