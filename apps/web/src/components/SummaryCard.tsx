import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';

type Props = {
  label: string;
  /** The big figure. A node so "—" and "104.8K" work. */
  value: ReactNode;
  unit?: string;
  icon?: IconName;
  /** Optional extra line under the figure, e.g. a "vs last week" delta chip. Only pass real numbers. */
  footer?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  'data-testid'?: string;
};

/** Reference-style stat card: icon tile, label, big figure. A button (aria-pressed) when it filters something. */
export function SummaryCard({ label, value, unit, icon, footer, selected, onClick, 'data-testid': testId }: Props) {
  const body = (
    <>
      <span className="sc-head">
        {icon && <span className="sc-icon"><Icon name={icon} size={18} /></span>}
        <span className="sc-label">{label}</span>
      </span>
      <span className="sc-value">
        {value}
        {unit && <span className="sc-unit"> {unit}</span>}
      </span>
      {footer && <span className="sc-foot">{footer}</span>}
    </>
  );
  if (onClick) {
    return <button type="button" className="summary-card" aria-pressed={!!selected} onClick={onClick} data-testid={testId}>{body}</button>;
  }
  return <div className="summary-card" data-testid={testId}>{body}</div>;
}
