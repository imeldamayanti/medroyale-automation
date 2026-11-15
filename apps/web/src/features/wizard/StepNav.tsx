import { WIZARD_STEPS, type WizardStep } from '@mr/contracts';
import { Stepper, type StepperItem } from '../../components/ui';

const LABEL: Record<WizardStep, string> = { upload: 'Upload', hook: 'Hook', 'first-frame': 'First frame', edit: 'Edit', schedule: 'Schedule' };

/** The five wizard steps as a stepper. Steps ahead of the video's status are locked; "upload" is never a link. */
export function StepNav({ videoId, current, active }: { videoId: string; current: WizardStep | 'done'; active: WizardStep }) {
  const reached = current === 'done' ? WIZARD_STEPS.length - 1 : WIZARD_STEPS.indexOf(current);
  const items: StepperItem[] = WIZARD_STEPS.map((s, i) => ({
    id: s,
    label: LABEL[s],
    state: i > reached ? 'locked' : s === active ? 'active' : i < reached || current === 'done' ? 'done' : 'todo',
    to: i > reached || s === 'upload' ? undefined : `/videos/${videoId}/${s}`,
  }));
  return <Stepper items={items} />;
}
