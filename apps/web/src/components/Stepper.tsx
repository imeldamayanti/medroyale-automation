import { Link } from 'react-router';
import { Icon } from './icons';

export type StepState = 'done' | 'active' | 'todo' | 'locked';
export type StepperItem = { id: string; label: string; state: StepState; to?: string };

/** Horizontal numbered stepper. Done = check, locked = lock icon + label (never colour alone). */
export function Stepper({ items, label = 'Steps' }: { items: StepperItem[]; label?: string }) {
  return (
    <nav aria-label={label} className="stepper">
      <ol>
        {items.map((s, i) => {
          const dot = (
            <span className={`step-dot step-${s.state}`} aria-hidden="true">
              {s.state === 'done' ? <Icon name="check" size={14} /> : s.state === 'locked' ? <Icon name="lock" size={13} /> : i + 1}
            </span>
          );
          const text = <span className="step-text">{s.label}{s.state === 'locked' && <span className="sr-only"> (locked)</span>}</span>;
          return (
            <li key={s.id} className={`step step-${s.state}`}>
              {s.to ? (
                <Link to={s.to} aria-current={s.state === 'active' ? 'step' : undefined} className="step-link">{dot}{text}</Link>
              ) : (
                <span className="step-link" aria-current={s.state === 'active' ? 'step' : undefined}>{dot}{text}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
