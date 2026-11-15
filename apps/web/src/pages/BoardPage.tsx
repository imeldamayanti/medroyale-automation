import { stepForStatus, type Video, type VideoStatus } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AvatarStack, Button, EmptyState, StatusPill, SummaryCard, type IconName } from '../components/ui';
import { VideoCover } from '../components/VideoCover';
import { useData } from '../data/DataProvider';
import { parsePlayers } from '../lib/players';
import { postTimeLines } from '../lib/time';

export const BOARD_COLUMNS: { name: string; statuses: VideoStatus[] }[] = [
  { name: 'Needs hook', statuses: ['hook_pending'] },
  { name: 'Needs approval', statuses: ['first_frame_pending', 'edit_pending', 'schedule_pending'] },
  { name: 'Editing', statuses: ['uploaded', 'analyzing', 'editing', 'rendering', 'failed'] },
  { name: 'Scheduled', statuses: ['scheduled', 'ready', 'posting'] },
  { name: 'Posted', statuses: ['posted', 'measured'] },
];

const COLUMN_ICON: Record<string, IconName> = { 'Needs hook': 'hook', 'Needs approval': 'check-circle', Editing: 'scissors', Scheduled: 'clock', Posted: 'send' };

function hrefFor(v: Video): string {
  const step = stepForStatus(v.status);
  return step === 'done' ? `/videos/${v.videoId}/schedule` : `/videos/${v.videoId}/${step}`;
}

function ReelCard({ v }: { v: Video }) {
  const { left, right } = parsePlayers(v.episode);
  const players = [left, right].filter(Boolean);
  const time = postTimeLines(v.postAtUk);
  return (
    <Link to={hrefFor(v)} className="vcard">
      <VideoCover video={v} />
      <div className="vcard-body">
        <div className="vcard-ep">{v.episode}</div>
        <div className="vcard-hook">{v.hookText || 'No hook yet'}</div>
        <div className="vcard-foot">
          {players.length > 0 ? <AvatarStack names={players} size={28} /> : <span />}
          <StatusPill status={v.status} />
        </div>
        <div className="vcard-time">
          <div>{time.date}</div>
          <div>{time.times}</div>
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
      <div className="page-head">
        <h1>This week's reels</h1>
        <p className="muted small" style={{ margin: 0 }}>Drop a raw 1v1 game. The AI suggests a hook and edits it; you approve each step.</p>
      </div>
      {!videos && <p className="muted">Loading…</p>}
      {videos && (
        <>
          <div className="tiles-5">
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
          {filter && (
            <div className="row">
              <span className="small muted">Showing only “{filter}”.</span>
              <Button variant="ghost" onClick={() => setFilter(null)}>Show all</Button>
            </div>
          )}
          <div className={`board${filter ? ' single' : ''}`}>
            {columns.map((col) => {
              const items = videos.filter((v) => col.statuses.includes(v.status));
              return (
                <section key={col.name} role="region" aria-label={col.name}>
                  <div className="col-head">
                    <h3 id={`col-${col.name}`}>{col.name}</h3>
                    <span className="small muted">{items.length} reel{items.length === 1 ? '' : 's'}</span>
                  </div>
                  {items.length === 0 && <EmptyState>No reels here.</EmptyState>}
                  {items.map((v) => <ReelCard key={v.videoId} v={v} />)}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
