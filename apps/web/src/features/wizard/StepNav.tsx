import { WIZARD_STEPS, type WizardStep } from '@mr/contracts';
import { Stepper, type StepperItem } from '../../components/ui';

const LABEL: Record<WizardStep, string> = { upload: 'Upload', hook: 'Hook', 'first-frame': 'First frame', edit: 'Edit', schedule: 'Schedule' };

/** The five wizard steps as a stepper. Steps ahead of the video's status are locked; "upload" is never a link. */
export function StepNav({ videoId, current, active, steps = WIZARD_STEPS }: { videoId: string; current: WizardStep | 'done'; active: WizardStep; steps?: readonly WizardStep[] }) {
  const reached = current === 'done' ? steps.length - 1 : steps.indexOf(current);
  const items: StepperItem[] = steps.map((s, i) => ({
    id: s,
    label: LABEL[s],
    state: i > reached ? 'locked' : s === active ? 'active' : i < reached || current === 'done' ? 'done' : 'todo',
    to: i > reached || s === 'upload' ? undefined : `/videos/${videoId}/${s}`,
  }));
  return <Stepper items={items} />;
}
