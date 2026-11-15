import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';

export type BannerTone = 'info' | 'warn' | 'error' | 'success';
const ICON: Record<BannerTone, IconName> = { info: 'info', warn: 'alert', error: 'x-circle', success: 'check-circle' };

/** Inline message. Icon + text, so meaning never rests on colour alone. Pass role="alert" for errors that appear after an action. */
export function Banner({ tone = 'info', children, role, className = '' }: { tone?: BannerTone; children: ReactNode; role?: 'alert' | 'status'; className?: string }) {
  return (
    <div className={`banner banner-${tone} ${className}`.trim()} role={role}>
      <Icon name={ICON[tone]} size={18} />
      <div>{children}</div>
    </div>
  );
}
