import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

type Props = {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  /** Shows a spinner and blocks clicks; the label stays so the accessible name does not change. */
  loading?: boolean;
  icon?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** All buttons in the editor. 40 px tall (32 px small, with a 40 px hit area), visible focus ring, disabled and loading states. */
export function Button({ variant = 'primary', size = 'md', loading, icon, className = '', children, disabled, ...rest }: Props) {
  return (
    <button type="button" className={`btn btn-${variant}${size === 'sm' ? ' btn-sm' : ''} ${className}`.trim()} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
