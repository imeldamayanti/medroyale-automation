import type { HTMLAttributes, ReactNode } from 'react';

/** White card, 20 px radius, soft shadow. `inset` swaps to the flat grey tile used inside cards. */
export function Card({ children, className = '', inset, ...rest }: { children: ReactNode; className?: string; inset?: boolean } & HTMLAttributes<HTMLDivElement>) {
  return <div className={`card ${inset ? 'card-inset' : ''} ${className}`.trim()} {...rest}>{children}</div>;
}

/** Small uppercase section label (MAIN MENU, "Hook colour"). */
export function SectionLabel({ children, id, htmlFor }: { children: ReactNode; id?: string; htmlFor?: string }) {
  return htmlFor ? <label className="label" id={id} htmlFor={htmlFor}>{children}</label> : <div className="label" id={id}>{children}</div>;
}

/** Empty state: one muted line. */
export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
