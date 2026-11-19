import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';

type Props = {
  label: string;
  /** The big figure. A node so "—" and "104.8K" work. */
  value: ReactNode;
  unit?: string;
  icon?: IconName;
  /** Optional line under the figure, e.g. a "vs last week" delta. Only pass real numbers. */
  footer?: ReactNode;
  /** An <InfoTip> explaining the term. Ignored on a clickable card (a button cannot hold a button). */
  info?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  'data-testid'?: string;
};

/** Reference-style stat card: icon tile, label, big figure. A button (aria-pressed) when it filters something. */
export function SummaryCard({ label, value, unit, icon, footer, info, selected, onClick, 'data-testid': testId }: Props) {
  const body = (
    <>
      <span className="sum-top">
        {icon && <span className="sum-tile"><Icon name={icon} size={18} /></span>}
        <span className="sum-ttl">{label}</span>
        {!onClick && info}
      </span>
      <span className="sum-num">
        {value}
        {unit && <span className="sum-unit">{unit}</span>}
      </span>
      {footer && <span className="sum-foot">{footer}</span>}
    </>
  );
  if (onClick) {
    return <button type="button" className="sum" aria-pressed={!!selected} onClick={onClick} data-testid={testId}>{body}</button>;
  }
  return <div className="sum" data-testid={testId}>{body}</div>;
}
