import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

type Props = {
  variant?: ButtonVariant;
  /** Shows a spinner and blocks clicks; the label stays so the accessible name does not change. */
  loading?: boolean;
  icon?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

/** All buttons in the editor. 40 px tall, visible focus ring, disabled and loading states. */
export function Button({ variant = 'primary', loading, icon, className = '', children, disabled, ...rest }: Props) {
  return (
    <button type="button" className={`btn btn-${variant} ${className}`.trim()} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
