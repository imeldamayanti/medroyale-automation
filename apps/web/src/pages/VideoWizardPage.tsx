import { stepForStatus, WIZARD_STEPS, type Video, type WizardStep } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { StatusPill } from '../components/ui';
import { useData } from '../data/DataProvider';
import { AnalyzingStep } from '../features/wizard/AnalyzingStep';
import { EditStep } from '../features/wizard/EditStep';
import { FirstFrameStep } from '../features/wizard/FirstFrameStep';
import { HookStep } from '../features/wizard/HookStep';
import { ScheduleStep } from '../features/wizard/ScheduleStep';
import { StepNav } from '../features/wizard/StepNav';

const isStep = (s: string | undefined): s is WizardStep => !!s && (WIZARD_STEPS as readonly string[]).includes(s);

export function VideoWizardPage() {
  const { id = '', step } = useParams();
  const data = useData();
  const nav = useNavigate();
  const [video, setVideo] = useState<Video | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    setVideo(undefined);
    data.getVideo(id).then((v) => live && setVideo(v ?? null));
    return () => {
      live = false;
    };
  }, [data, id]);

  if (video === undefined) return <p className="muted">Loading…</p>;
  if (video === null) return <p>Video not found. <Link to="/">Back to board</Link></p>;

  const current = stepForStatus(video.status);
  const reached = current === 'done' ? WIZARD_STEPS.length - 1 : WIZARD_STEPS.indexOf(current);
  const target = current === 'done' ? 'schedule' : current;
  // Still uploading/analysing: the only screen is the AI progress (step "upload").
  if (current === 'upload' && step !== 'upload') return <Navigate to={`/videos/${id}/upload`} replace />;
  if (!isStep(step) || (step === 'upload' && current !== 'upload') || WIZARD_STEPS.indexOf(step) > reached) {
    return <Navigate to={`/videos/${id}/${target}`} replace />;
  }
  const readOnly = current === 'done' || WIZARD_STEPS.indexOf(step) < reached;

  const onDone = (v: Video) => {
    setVideo(v);
    const next = stepForStatus(v.status);
    nav(next === 'done' ? '/' : `/videos/${id}/${next}`);
  };
  const onChange = (v: Video) => {
    setVideo(v);
    const next = stepForStatus(v.status);
    if (next !== 'done') nav(`/videos/${id}/${next}`);
  };
  const props = { video, readOnly, onDone, onChange };

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <Link to="/" className="small muted">← Board</Link>
          <h1 style={{ marginTop: 4 }}>{video.episode}</h1>
        </div>
        <StatusPill status={video.status} />
      </div>
      <StepNav videoId={id} current={current} active={step} />
      {step === 'upload' && <AnalyzingStep key={`up-${video.status}`} {...props} />}
      {step === 'hook' && <HookStep key={`hook-${video.status}`} {...props} />}
      {step === 'first-frame' && <FirstFrameStep key={`ff-${video.status}`} {...props} />}
      {step === 'edit' && <EditStep key={`edit-${video.status}`} {...props} />}
      {step === 'schedule' && <ScheduleStep key={`sch-${video.status}`} {...props} />}
    </div>
  );
}
