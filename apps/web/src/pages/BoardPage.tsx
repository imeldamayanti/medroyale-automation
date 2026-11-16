import { stepForStatus, type Video, type VideoStatus } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, EmptyState, Icon, StatusPill, SummaryCard, type IconName } from '../components/ui';
import { GoogleCard } from '../components/GoogleCard';
import { VideoCover } from '../components/VideoCover';
import { useData } from '../data/DataProvider';
import { postTimeLines } from '../lib/time';

export const BOARD_COLUMNS: { name: string; statuses: VideoStatus[] }[] = [
  { name: 'Needs hook', statuses: ['hook_pending'] },
  { name: 'Needs approval', statuses: ['first_frame_pending', 'edit_pending', 'schedule_pending'] },
  { name: 'Editing', statuses: ['uploaded', 'analyzing', 'editing', 'rendering', 'failed'] },
  { name: 'Scheduled', statuses: ['scheduled', 'ready', 'posting'] },
  { name: 'Posted', statuses: ['posted', 'measured'] },
];

const COLUMN_ICON: Record<string, IconName> = { 'Needs hook': 'clock', 'Needs approval': 'edit', Editing: 'scissors', Scheduled: 'calendar', Posted: 'send' };

function hrefFor(v: Video): string {
  const step = stepForStatus(v.status);
  return step === 'done' ? `/videos/${v.videoId}/schedule` : `/videos/${v.videoId}/${step}`;
}

function ReelCard({ v }: { v: Video }) {
  const t = postTimeLines(v.postAtUk);
  const [uk, wita] = t.times.split(' · ');
  return (
    <Link to={hrefFor(v)} className="vc">
      <span className="pl">{v.episode}</span>
      <VideoCover video={v} />
      <span className="hk">{v.hookText || 'No hook yet'}</span>
      <div className="row"><StatusPill status={v.status} /></div>
      <div className="tm">
        <Icon name="clock" size={16} />
        <div className="stack" style={{ gap: 0 }}>
          <span>{t.times ? `${t.date}, ${uk}` : '—'}</span>
          {wita && <span>{wita}</span>}
        </div>
      </div>
    </Link>
  );
}

export function BoardPage() {
  const data = useData();
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    data.listVideos().then((v) => live && setVideos(v));
    return () => {
      live = false;
    };
  }, [data]);

  const columns = filter ? BOARD_COLUMNS.filter((c) => c.name === filter) : BOARD_COLUMNS;

  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Board</h1>
      <GoogleCard />
      {!videos && <p className="muted">Loading…</p>}
      {videos && (
        <>
          <div className="grid-5">
            {BOARD_COLUMNS.map((col) => {
              const n = videos.filter((v) => col.statuses.includes(v.status)).length;
              return (
                <SummaryCard
                  key={col.name}
                  label={col.name}
                  icon={COLUMN_ICON[col.name]}
                  value={n}
                  unit={n === 1 ? 'reel' : 'reels'}
                  selected={filter === col.name}
                  onClick={() => setFilter((f) => (f === col.name ? null : col.name))}
                />
              );
            })}
          </div>
          <div className="row sb">
            <div className="row">
              <h2>Reels</h2>
              <span className="small muted">{filter ? `Showing ${filter.toLowerCase()} only` : 'All five columns'}</span>
            </div>
            {filter && <Button variant="secondary" size="sm" onClick={() => setFilter(null)} icon={<Icon name="x" size={16} />}>Clear filter</Button>}
          </div>
          <div className={`board${filter ? ' single' : ''}`}>
            {columns.map((col) => {
              const items = videos.filter((v) => col.statuses.includes(v.status));
              return (
                <section key={col.name} role="region" aria-label={col.name}>
                  <div className="col-h">
                    <h3 id={`col-${col.name}`}>{col.name}</h3>
                    <span className="cnt-chip">{items.length}</span>
                  </div>
                  <div className="col-b">
                    {items.length === 0 && <EmptyState>No reels here.</EmptyState>}
                    {items.map((v) => <ReelCard key={v.videoId} v={v} />)}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
