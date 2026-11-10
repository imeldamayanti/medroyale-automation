import { firstFrameTime } from '@mr/contracts';
import { useState } from 'react';
import { Button, Chip } from '../../components/ui';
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
      <div className="stack" style={{ gap: 8, alignItems: 'center' }}>
        <PhonePreview src={video.src} poster={video.poster} edl={edl} styleId={video.styleId} time={firstFrameTime(edl)} showSafeZone={safe} />
        <Chip label="Instagram safe zone" sub={safe ? 'shown (approx.)' : 'hidden'} selected={safe} onClick={() => setSafe((x) => !x)} />
      </div>
      <div className="stack">
        <h2>Check the first frame</h2>
        <p className="muted small">This is what people see at 0.5 s, before they decide to scroll. Style: {STYLE_TOKENS[video.styleId].name}.</p>
        <div className="label">Hook colour</div>
        <div className="row">
          {palette.map((c, i) => (
            <Chip key={c} selected={color === i} onClick={() => !readOnly && setColor(i)} label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 16, height: 16, borderRadius: 999, background: c, border: '1px solid var(--line)' }} />{COLOR_NAMES[i]}</span>} sub={color === i ? 'current choice' : undefined} />
          ))}
        </div>
        {!readOnly && (
          <div className="row">
            <Button onClick={() => approve({ edl })} disabled={busy}>Approve first frame</Button>
            <Button variant="ghost" onClick={revise} disabled={busy}>Revise hook</Button>
            {error && <span className="warn" role="alert">{error}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
