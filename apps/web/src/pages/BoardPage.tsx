import { stepForStatus, type Video, type VideoStatus } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button, StatusPill } from '../components/ui';
import { useData } from '../data/DataProvider';
import { formatPostTime } from '../lib/time';

export const BOARD_COLUMNS: { name: string; statuses: VideoStatus[] }[] = [
  { name: 'Needs hook', statuses: ['hook_pending'] },
  { name: 'Needs approval', statuses: ['first_frame_pending', 'edit_pending', 'schedule_pending'] },
  { name: 'Editing', statuses: ['uploaded', 'analyzing', 'editing', 'rendering', 'failed'] },
  { name: 'Scheduled', statuses: ['scheduled', 'ready', 'posting'] },
  { name: 'Posted', statuses: ['posted', 'measured'] },
];

function hrefFor(v: Video): string {
  const step = stepForStatus(v.status);
  return step === 'done' ? `/videos/${v.videoId}/schedule` : `/videos/${v.videoId}/${step}`;
}

export function BoardPage() {
  const data = useData();
  const [videos, setVideos] = useState<Video[] | null>(null);
  useEffect(() => {
    let live = true;
    data.listVideos().then((v) => live && setVideos(v));
    return () => {
      live = false;
    };
  }, [data]);

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>This week's reels</h1>
          <p className="muted small">Drop a raw 1v1 game. The AI suggests a hook and edits it; you approve each step.</p>
        </div>
        <Link to="/videos/new"><Button>+ Drop video</Button></Link>
      </div>
      {!videos && <p className="muted">Loading…</p>}
      {videos && (
        <div className="board">
          {BOARD_COLUMNS.map((col) => {
            const items = videos.filter((v) => col.statuses.includes(v.status));
            return (
              <section key={col.name} role="region" aria-label={col.name}>
                <h3 id={`col-${col.name}`}>{col.name}</h3>
                <span className="small muted">{items.length} reel{items.length === 1 ? '' : 's'}</span>
                {items.map((v) => (
                  <Link key={v.videoId} to={hrefFor(v)} className="card vcard">
                    <div className="small muted">{v.episode}</div>
                    <div style={{ fontWeight: 500, margin: '6px 0' }}>{v.hookText || 'No hook yet'}</div>
                    <div className="row small">
                      <StatusPill status={v.status} />
                      <span className="muted">{formatPostTime(v.postAtUk)}</span>
                    </div>
                  </Link>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
