import { useState } from 'react';
import { Button, Card, Chip } from '../../components/ui';
import { useCurrentUser, useData } from '../../data/DataProvider';
import { formatPostTime, isoToUkWall, ukWallToIso } from '../../lib/time';
import type { StepProps } from './types';

export function ScheduleStep({ video, readOnly, onDone }: StepProps) {
  const data = useData();
  const { user } = useCurrentUser();
  const [when, setWhen] = useState(video.postAtUk);
  const [caption, setCaption] = useState(video.caption);
  const [trial, setTrial] = useState(video.trialStrategy);

  const approve = async () => {
    if (!user) return;
    await data.updateVideo(video.videoId, { postAtUk: when, caption, trialStrategy: trial });
    onDone(await data.approve(video.videoId, user));
  };

  return (
    <div className="stack" style={{ maxWidth: 720 }}>
      <h2>Schedule the post</h2>
      <p className="muted small">AI suggestion: {formatPostTime(video.postAtUk)}, when @medroyaleuk followers are most online.</p>
      <Card className="stack" style={{ gap: 8 }}>
        <label htmlFor="when" className="label">Post at (UK time)</label>
        <input id="when" type="datetime-local" className="field" value={isoToUkWall(when)} disabled={readOnly} onChange={(e) => { const iso = ukWallToIso(e.target.value); if (iso) setWhen(iso); }} />
        <span className="small muted">{formatPostTime(when)}</span>
      </Card>
      <Card className="stack" style={{ gap: 8 }}>
        <label htmlFor="caption" className="label">Caption</label>
        <textarea id="caption" className="field" rows={8} value={caption} disabled={readOnly} onChange={(e) => setCaption(e.target.value)} />
      </Card>
      <div className="label">Trial reel</div>
      <div className="row">
        <Chip label="Auto-share if it performs" sub="SS_PERFORMANCE · nobody opens the app" selected={trial === 'SS_PERFORMANCE'} onClick={() => !readOnly && setTrial('SS_PERFORMANCE')} />
        <Chip label="Manual" sub="someone shares it from the app" selected={trial === 'MANUAL'} onClick={() => !readOnly && setTrial('MANUAL')} />
      </div>
      {readOnly ? (
        <p className="small muted">Approved{video.scheduleApprovedBy ? ` by ${video.scheduleApprovedBy === 'aamir' ? 'Aamir' : 'Imelda'}` : ''}.</p>
      ) : (
        <div className="row"><Button onClick={approve}>Approve schedule</Button></div>
      )}
    </div>
  );
}
