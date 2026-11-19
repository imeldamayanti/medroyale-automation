import { firstFrameTime } from '@mr/contracts';
import { useState } from 'react';
import { Banner, Button, Card, CardHeader, Chip, Icon, StatusChip, Switch } from '../../components/ui';
import { useData } from '../../data/DataProvider';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import { RealStill } from './RealStill';
import { PLAYER_W, type StepProps } from './types';
import { useApprove } from './useApprove';

const COLOR_NAMES = ['Colour 1', 'Colour 2', 'Colour 3', 'Colour 4'];

export function FirstFrameStep({ video, readOnly, onDone, onChange }: StepProps) {
  const data = useData();
  const [color, setColor] = useState(video.edl?.hook.colorIndex ?? 0);
  const [safe, setSafe] = useState(false);
  const { approve, busy, error } = useApprove(video, onDone);
  const palette = STYLE_TOKENS[video.styleId].hookBg;
  if (!video.edl) return <p className="muted">No edit data yet.</p>;
  const edl = { ...video.edl, hook: { ...video.edl.hook, colorIndex: color } };
  const { left, right } = edl.players;

  const revise = async () => onChange(await data.revise(video.videoId, 'hook'));
  const preview = <PhonePreview src={video.src} poster={video.poster} edl={edl} styleId={video.styleId} time={firstFrameTime(edl)} showSafeZone={safe} width={PLAYER_W} />;

  return (
    <div className="wiz">
      <Card className="pcard">
        {safe ? (
          preview
        ) : (
          <div style={{ width: PLAYER_W }}>
            <RealStill engineId={video.engineId} edl={edl} styleId={video.styleId} fallback={preview} />
          </div>
        )}
        <div className="row sb" style={{ width: '100%' }}>
          <span className="label">{safe ? 'Live preview with the safe zone' : 'Rendered still at 0.5 s · 1080 × 1920'}</span>
          <StatusChip tone="info" icon="eye">First frame</StatusChip>
        </div>
      </Card>
      <div className="wiz-main">
        <h2 className="sr-only">Check the first frame</h2>
        <Card>
          <CardHeader title="What you are approving" />
          <p className="small muted">This is what people see at 0.5 s, before they decide to scroll.</p>
          <div className="stack" style={{ gap: 12 }}>
            <div className="row sb"><span className="small muted">Hook</span><span className="small b6">{edl.hook.text}</span></div>
            <hr className="hr" />
            <div className="row sb"><span className="small muted">Style</span><StatusChip tone="info">{STYLE_TOKENS[video.styleId].name}</StatusChip></div>
            {(left || right) && (
              <>
                <hr className="hr" />
                <div className="row sb"><span className="small muted">Players</span><span className="small b6">{left} (left) · {right} (right)</span></div>
              </>
            )}
            <hr className="hr" />
            <div className="row sb"><span className="small muted">Hook visible</span><span className="small b6 tn">0 – 3.5 s</span></div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Hook colour" right={<span className="cap muted">Change it here if the frame looks off</span>} />
          <div className="row" style={{ gap: 8 }}>
            {palette.map((c, i) => (
              <Chip key={c} selected={color === i} onClick={() => !readOnly && setColor(i)} label={<><span className="swatch" style={{ background: c }} />{COLOR_NAMES[i]}</>} />
            ))}
          </div>
          <div className="row sb">
            <div className="row" style={{ gap: 12 }}><Icon name="shield" className="muted" /><span className="small b6">Show safe zone</span></div>
            <Switch checked={safe} onChange={setSafe} label="Show safe zone" />
          </div>
        </Card>
        {!readOnly && (
          <div className="wiz-actions">
            {error && <Banner tone="error" role="alert">{error}</Banner>}
            <Button variant="secondary" onClick={revise} disabled={busy} icon={<Icon name="redo" />}>Revise hook</Button>
            <Button onClick={() => approve({ edl })} loading={busy} icon={<Icon name="check" />}>Approve first frame</Button>
          </div>
        )}
      </div>
    </div>
  );
}
