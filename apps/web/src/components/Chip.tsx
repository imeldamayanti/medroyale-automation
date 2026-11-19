import type { VideoStatus } from '@mr/contracts';
import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';

/** Selectable option (toggle). Selected = blue outline + tint. */
export function Chip({ label, sub, selected, onClick, disabled, className = '' }: { label: ReactNode; sub?: ReactNode; selected?: boolean; onClick?: () => void; disabled?: boolean; className?: string }) {
  return (
    <button type="button" className={`chip${sub ? ' has-sub' : ''} ${className}`.trim()} aria-pressed={!!selected} onClick={onClick} disabled={disabled}>
      <span className="chip-label">{label}</span>
      {sub && <span className="sub">{sub}</span>}
    </button>
  );
}

export type Tone = 'neutral' | 'info' | 'success' | 'danger' | 'warn';

/** Read-only label. Never colour alone: pass an icon for success/danger. */
export function StatusChip({ tone = 'neutral', icon, spinner, children, className = '' }: { tone?: Tone; icon?: IconName; spinner?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={`status-chip tone-${tone} ${className}`.trim()}>
      {spinner ? <span className="spinner" aria-hidden="true" style={{ width: 12, height: 12 }} /> : icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}

const LABEL: Record<VideoStatus, string> = {
  uploaded: 'Uploaded', analyzing: 'AI watching', hook_pending: 'Needs hook', first_frame_pending: 'Check first frame',
  editing: 'AI editing', edit_pending: 'Check edit', schedule_pending: 'Check schedule', scheduled: 'Scheduled',
  rendering: 'Rendering', ready: 'Ready to post', posting: 'Posting', posted: 'Posted', measured: 'Measured', failed: 'Failed',
};

const TONE: Record<VideoStatus, { tone: Tone; icon?: IconName; spinner?: boolean }> = {
  uploaded: { tone: 'neutral', icon: 'upload' }, analyzing: { tone: 'info', spinner: true }, hook_pending: { tone: 'warn', icon: 'clock' },
  first_frame_pending: { tone: 'warn', icon: 'frame' }, editing: { tone: 'info', spinner: true }, edit_pending: { tone: 'warn', icon: 'edit' },
  schedule_pending: { tone: 'warn', icon: 'calendar' }, scheduled: { tone: 'info', icon: 'calendar' }, rendering: { tone: 'info', spinner: true },
  ready: { tone: 'success', icon: 'check' }, posting: { tone: 'info', spinner: true }, posted: { tone: 'success', icon: 'check' },
  measured: { tone: 'success', icon: 'chart' }, failed: { tone: 'danger', icon: 'x-circle' },
};

export function StatusPill({ status }: { status: VideoStatus }) {
  const t = TONE[status];
  return <StatusChip tone={t.tone} icon={t.icon} spinner={t.spinner}>{LABEL[status]}</StatusChip>;
}
