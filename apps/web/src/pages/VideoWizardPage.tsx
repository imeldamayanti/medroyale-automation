import { stepForStatus, stepsFor, WIZARD_STEPS, type Video, type WizardStep } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { StatusPill } from '../components/ui';
import { useCrumbTitle } from '../components/Layout';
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
  useCrumbTitle(video?.episode);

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
  // A trial reel (Weekly plan) only has the hook and the schedule.
  const steps = stepsFor(video);
  const reached = current === 'done' ? steps.length - 1 : steps.indexOf(current);
  const target = current === 'done' ? 'schedule' : current;
  // Still uploading/analysing: the only screen is the AI progress (step "upload").
  if (current === 'upload' && step !== 'upload') return <Navigate to={`/videos/${id}/upload`} replace />;
  if (!isStep(step) || !steps.includes(step) || (step === 'upload' && current !== 'upload') || steps.indexOf(step) > reached) {
    return <Navigate to={`/videos/${id}/${target}`} replace />;
  }
  const readOnly = current === 'done' || steps.indexOf(step) < reached;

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
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">{video.episode} <StatusPill status={video.status} /></h1>
      <StepNav videoId={id} current={current} active={step} steps={steps} />
      {step === 'upload' && <AnalyzingStep key={`up-${video.status}`} {...props} />}
      {step === 'hook' && <HookStep key={`hook-${video.status}`} {...props} />}
      {step === 'first-frame' && <FirstFrameStep key={`ff-${video.status}`} {...props} />}
      {step === 'edit' && <EditStep key={`edit-${video.status}`} {...props} />}
      {step === 'schedule' && <ScheduleStep key={`sch-${video.status}`} {...props} />}
    </div>
  );
}
