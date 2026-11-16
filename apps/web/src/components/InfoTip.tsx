import { useId, useState, type ReactNode } from 'react';
import { Icon } from './icons';

/**
 * A small (i) button that explains a term in plain English. Shows on hover, on keyboard focus and on tap or click;
 * Escape or moving away closes it. `align="right"` lines the pop-up up with its right edge so it stays inside a card.
 */
export function InfoTip({ term, children, align = 'left' }: { term: string; children: ReactNode; align?: 'left' | 'right' }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className={`tip${open ? ' open' : ''}`}>
      <button
        type="button"
        className="tip-btn"
        aria-label={`What is ${term}?`}
        aria-expanded={open}
        aria-describedby={id}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
      >
        <Icon name="info" size={16} />
      </button>
      <span role="tooltip" id={id} className={`tip-pop${align === 'right' ? ' right' : ''}`}>
        <span className="tip-term">{term}</span>
        {children}
      </span>
    </span>
  );
}
