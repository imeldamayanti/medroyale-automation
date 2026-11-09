import { useState } from 'react';
import { Button, Chip } from '../../components/ui';
import { useCurrentUser, useData } from '../../data/DataProvider';
import { PhonePreview } from '../preview/PhonePreview';
import { STYLE_TOKENS } from '../preview/styles';
import type { StepProps } from './types';

const COLOR_NAMES = ['Colour 1', 'Colour 2', 'Colour 3', 'Colour 4'];

export function FirstFrameStep({ video, readOnly, onDone, onChange }: StepProps) {
  const data = useData();
  const { user } = useCurrentUser();
  const [color, setColor] = useState(video.edl?.hook.colorIndex ?? 0);
  const palette = STYLE_TOKENS[video.styleId].hookBg;
  if (!video.edl) return <p className="muted">No edit data yet.</p>;
  const edl = { ...video.edl, hook: { ...video.edl.hook, colorIndex: color } };

  const approve = async () => {
    if (!user) return;
    await data.updateVideo(video.videoId, { edl });
    onDone(await data.approve(video.videoId, user));
  };
  const revise = async () => onChange(await data.updateVideo(video.videoId, { status: 'hook_pending' }));

  return (
    <div className="wizard">
      <PhonePreview src={video.src} poster={video.poster} edl={edl} styleId={video.styleId} time={0.5} />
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
            <Button onClick={approve}>Approve first frame</Button>
            <Button variant="ghost" onClick={revise}>Revise hook</Button>
          </div>
        )}
      </div>
    </div>
  );
}
