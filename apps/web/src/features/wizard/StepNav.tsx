import { WIZARD_STEPS, type WizardStep } from '@mr/contracts';
import { Link } from 'react-router';

const LABEL: Record<WizardStep, string> = { upload: '1 Upload', hook: '2 Hook', 'first-frame': '3 First frame', edit: '4 Edit', schedule: '5 Schedule' };

export function StepNav({ videoId, current, active }: { videoId: string; current: WizardStep | 'done'; active: WizardStep }) {
  const reached = current === 'done' ? WIZARD_STEPS.length - 1 : WIZARD_STEPS.indexOf(current);
  return (
    <nav aria-label="Steps" className="row">
      {WIZARD_STEPS.map((s, i) => {
        const style = { opacity: i > reached ? 0.4 : 1, borderColor: s === active ? 'var(--ink)' : undefined };
        if (i > reached || s === 'upload') return <span key={s} className="pill" style={style}>{LABEL[s]}{i > reached ? ' 🔒' : ''}</span>;
        return <Link key={s} to={`/videos/${videoId}/${s}`} className="pill" style={{ ...style, textDecoration: 'none' }} aria-current={s === active ? 'step' : undefined}>{LABEL[s]}</Link>;
      })}
    </nav>
  );
}
