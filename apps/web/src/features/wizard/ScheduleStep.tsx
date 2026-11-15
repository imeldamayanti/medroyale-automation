import { useState } from 'react';
import { Banner, Button, Card, Chip, SectionLabel } from '../../components/ui';
import { formatPostTime, isoToUkWall, ukWallToIso } from '../../lib/time';
import type { StepProps } from './types';
import { useApprove } from './useApprove';

export function ScheduleStep({ video, readOnly, onDone }: StepProps) {
  const [when, setWhen] = useState(video.postAtUk);
  const [caption, setCaption] = useState(video.caption);
  const [trial, setTrial] = useState(video.trialStrategy);

  const { approve, busy, error } = useApprove(video, onDone);

  return (
    <div className="wizard-panels" style={{ maxWidth: 760 }}>
      <div className="page-head">
        <h2>Schedule the post</h2>
        <p className="muted small" style={{ margin: 0 }}>AI suggestion: {formatPostTime(video.postAtUk)}, when @medroyaleuk followers are most online.</p>
      </div>
      <Card className="stack" style={{ gap: 8 }}>
        <SectionLabel htmlFor="when">Post at (UK time)</SectionLabel>
        <input id="when" type="datetime-local" className="field" value={isoToUkWall(when)} disabled={readOnly} onChange={(e) => { const iso = ukWallToIso(e.target.value); if (iso) setWhen(iso); }} />
        <span className="small muted">{formatPostTime(when)}</span>
      </Card>
      <Card className="stack" style={{ gap: 8 }}>
        <SectionLabel htmlFor="caption">Caption</SectionLabel>
        <textarea id="caption" className="field" rows={8} value={caption} disabled={readOnly} onChange={(e) => setCaption(e.target.value)} />
      </Card>
      <Card className="stack" style={{ gap: 12 }}>
        <SectionLabel>Trial reel</SectionLabel>
        <div className="row">
          <Chip label="Auto-share if it performs" sub="SS_PERFORMANCE · nobody opens the app" selected={trial === 'SS_PERFORMANCE'} onClick={() => !readOnly && setTrial('SS_PERFORMANCE')} />
          <Chip label="Manual" sub="someone shares it from the app" selected={trial === 'MANUAL'} onClick={() => !readOnly && setTrial('MANUAL')} />
        </div>
      </Card>
      {readOnly ? (
        <p className="small muted">Approved{video.scheduleApprovedBy ? ` by ${video.scheduleApprovedBy === 'aamir' ? 'Aamir' : 'Imelda'}` : ''}.</p>
      ) : (
        <div className="row">
          <Button onClick={() => approve({ postAtUk: when, caption, trialStrategy: trial })} loading={busy}>Approve schedule</Button>
          {error && <Banner tone="error" role="alert">{error}</Banner>}
        </div>
      )}
    </div>
  );
}
