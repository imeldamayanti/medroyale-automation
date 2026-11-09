import type { VideoStatus } from '@mr/contracts';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Card({ children, className = '', ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`card ${className}`} {...rest}>{children}</div>;
}

export function Chip({ label, sub, selected, onClick }: { label: ReactNode; sub?: string; selected?: boolean; onClick?: () => void }) {
  return (
    <button type="button" className="chip" aria-pressed={!!selected} onClick={onClick}>
      {label}
      {sub && <span className="sub">{sub}</span>}
    </button>
  );
}

export function Button({ variant = 'primary', className = '', ...rest }: { variant?: 'primary' | 'ghost' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`btn ${variant === 'ghost' ? 'ghost' : ''} ${className}`} {...rest} />;
}

const LABEL: Record<VideoStatus, string> = {
  uploaded: 'Uploaded', analyzing: 'AI watching', hook_pending: 'Needs hook', first_frame_pending: 'Check first frame',
  editing: 'AI editing', edit_pending: 'Check edit', schedule_pending: 'Check schedule', scheduled: 'Scheduled',
  rendering: 'Rendering', ready: 'Ready to post', posting: 'Posting', posted: 'Posted', measured: 'Measured', failed: 'Failed',
};

export function StatusPill({ status }: { status: VideoStatus }) {
  return <span className="pill">{LABEL[status]}</span>;
}
