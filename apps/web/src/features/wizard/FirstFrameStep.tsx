import { firstFrameTime } from '@mr/contracts';
import { useState } from 'react';
import { Banner, Button, Card, Chip, SectionLabel } from '../../components/ui';
import { useData } from '../../data/DataProvider';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import type { StepProps } from './types';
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

  const revise = async () => onChange(await data.revise(video.videoId, 'hook'));

  return (
    <div className="wizard">
      <Card className="player-card">
        <PhonePreview src={video.src} poster={video.poster} edl={edl} styleId={video.styleId} time={firstFrameTime(edl)} showSafeZone={safe} />
        <Chip label="Instagram safe zone" sub={safe ? 'shown (approx.)' : 'hidden'} selected={safe} onClick={() => setSafe((x) => !x)} />
      </Card>
      <div className="wizard-panels">
        <div className="page-head">
          <h2>Check the first frame</h2>
          <p className="muted small" style={{ margin: 0 }}>This is what people see at 0.5 s, before they decide to scroll. Style: {STYLE_TOKENS[video.styleId].name}.</p>
        </div>
        <Card className="stack" style={{ gap: 12 }}>
          <SectionLabel>Hook colour</SectionLabel>
          <div className="row">
            {palette.map((c, i) => (
              <Chip key={c} selected={color === i} onClick={() => !readOnly && setColor(i)} label={<><span className="swatch" style={{ background: c, width: 18, height: 18, borderRadius: 999 }} />{COLOR_NAMES[i]}</>} sub={color === i ? 'current choice' : undefined} />
            ))}
          </div>
        </Card>
        {!readOnly && (
          <div className="row">
            <Button onClick={() => approve({ edl })} loading={busy}>Approve first frame</Button>
            <Button variant="secondary" onClick={revise} disabled={busy}>Revise hook</Button>
            {error && <Banner tone="error" role="alert">{error}</Banner>}
          </div>
        )}
      </div>
    </div>
  );
}
