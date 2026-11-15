import { useState } from 'react';
import { Banner, Button, Card, CardHeader, Icon, Segmented, StatusChip } from '../../components/ui';
import { formatPostTime, isoToUkWall, ukWallToIso } from '../../lib/time';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import { PLAYER_W, type StepProps } from './types';
import { useApprove } from './useApprove';

export function ScheduleStep({ video, readOnly, onDone }: StepProps) {
  const [when, setWhen] = useState(video.postAtUk);
  const [caption, setCaption] = useState(video.caption);
  const [trial, setTrial] = useState(video.trialStrategy);

  const { approve, busy, error } = useApprove(video, onDone);

  return (
    <div className="wiz">
      {video.edl && (
        <Card className="pcard">
          <PhonePreview src={video.src} poster={video.poster} edl={video.edl} styleId={video.styleId} width={PLAYER_W} />
          <div className="row sb" style={{ width: '100%' }}>
            <span className="label">Approved edit</span>
            <span className="locked-chip">{STYLE_TOKENS[video.styleId].name} style</span>
          </div>
        </Card>
      )}
      <div className="wiz-main" style={video.edl ? undefined : { gridColumn: '1 / -1', maxWidth: 760 }}>
        <h2 className="sr-only">Schedule the post</h2>
        <Card>
          <CardHeader title="Post time" right={<StatusChip tone="info" icon="spark">AI suggestion</StatusChip>} />
          <p style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500, letterSpacing: '-0.02em' }}>{formatPostTime(when)}</p>
          <p className="small muted">AI suggestion: {formatPostTime(video.postAtUk)}, when @medroyaleuk followers are most online.</p>
          <div className="field-wrap">
            <label htmlFor="when">Post at (UK time)</label>
            <input id="when" type="datetime-local" className="field" value={isoToUkWall(when)} disabled={readOnly} onChange={(e) => { const iso = ukWallToIso(e.target.value); if (iso) setWhen(iso); }} />
          </div>
          <span className="hint"><Icon name="info" size={16} />UK time comes first, WITA (UTC+8) follows.</span>
        </Card>
        <Card>
          <CardHeader title="Caption" right={<span className="cap muted tn">{caption.length} / 2,200</span>} />
          <div className="field-wrap">
            <label htmlFor="caption">Caption</label>
            <textarea id="caption" className="field" rows={8} value={caption} disabled={readOnly} onChange={(e) => setCaption(e.target.value)} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Trial reel mode" />
          <div>
            <Segmented<typeof trial>
              label="Trial reel mode"
              value={trial}
              disabled={readOnly}
              onChange={setTrial}
              options={[{ value: 'SS_PERFORMANCE', label: 'SS_PERFORMANCE' }, { value: 'MANUAL', label: 'MANUAL' }]}
            />
          </div>
          <div className="stack small" style={{ gap: 8 }}>
            <div className="row g8 nowrap" style={{ alignItems: 'flex-start' }}><Icon name="check" size={16} style={{ marginTop: 2, color: 'var(--b600)' }} /><span><span className="b6">SS_PERFORMANCE</span> auto-shares if it performs · nobody opens the app.</span></div>
            <div className="row g8 nowrap muted" style={{ alignItems: 'flex-start' }}><Icon name="clock" size={16} style={{ marginTop: 2 }} /><span><span className="b6">MANUAL</span> someone shares it from the app.</span></div>
          </div>
        </Card>
        {readOnly ? (
          <p className="small muted">Approved{video.scheduleApprovedBy ? ` by ${video.scheduleApprovedBy === 'aamir' ? 'Aamir' : 'Imelda'}` : ''}.</p>
        ) : (
          <div className="wiz-actions">
            {error && <Banner tone="error" role="alert">{error}</Banner>}
            <Button onClick={() => approve({ postAtUk: when, caption, trialStrategy: trial })} loading={busy} icon={<Icon name="check" />}>Approve schedule</Button>
          </div>
        )}
      </div>
    </div>
  );
}
