import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';

export type BannerTone = 'info' | 'warn' | 'error' | 'success';
const ICON: Record<BannerTone, IconName> = { info: 'info', warn: 'alert', error: 'x-circle', success: 'check-circle' };

/** Inline message with a border, icon and optional bold title, so meaning never rests on colour alone. Pass role="alert" for errors that appear after an action. */
export function Banner({ tone = 'info', title, children, role, className = '' }: { tone?: BannerTone; title?: string; children: ReactNode; role?: 'alert' | 'status'; className?: string }) {
  return (
    <div className={`bn bn-${tone} ${className}`.trim()} role={role}>
      <Icon name={ICON[tone]} size={20} />
      <div>
        {title && <span className="ttl">{title}</span>}
        <div>{children}</div>
      </div>
    </div>
  );
}
