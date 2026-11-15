import { Fragment } from 'react';
import { Link } from 'react-router';
import { Icon } from './icons';

export type StepState = 'done' | 'active' | 'todo' | 'locked';
export type StepperItem = { id: string; label: string; state: StepState; to?: string };

/** Numbered stepper card. Done = filled check, current = ringed number, locked = lock icon + "(locked)" for screen readers. */
export function Stepper({ items, label = 'Steps' }: { items: StepperItem[]; label?: string }) {
  return (
    <nav aria-label={label} className="stp">
      {items.map((s, i) => {
        const cls = `s ${s.state === 'done' ? 'done' : s.state === 'active' ? 'cur' : ''}`.trim();
        const inner = (
          <>
            <span className="c" aria-hidden="true">{s.state === 'done' ? <Icon name="check" size={14} /> : s.state === 'locked' ? <Icon name="lock" size={13} /> : i + 1}</span>
            <span className="t">{s.label}{s.state === 'locked' && <span className="sr-only"> (locked)</span>}</span>
          </>
        );
        return (
          <Fragment key={s.id}>
            {s.to ? <Link to={s.to} className={cls} aria-current={s.state === 'active' ? 'step' : undefined}>{inner}</Link> : <span className={cls} aria-current={s.state === 'active' ? 'step' : undefined}>{inner}</span>}
            {i < items.length - 1 && <span className={`ln${s.state === 'done' ? ' done' : ''}`} aria-hidden="true" />}
          </Fragment>
        );
      })}
    </nav>
  );
}
