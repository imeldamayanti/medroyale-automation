import type { HTMLAttributes, ReactNode } from 'react';

/** White card, 18 px radius, soft shadow. `flush` removes the padding (tables); `inset` is the flat grey tile. */
export function Card({ children, className = '', flush, inset, ...rest }: { children: ReactNode; className?: string; flush?: boolean; inset?: boolean } & HTMLAttributes<HTMLDivElement>) {
  return <div className={`card${flush ? ' card-flush' : ''}${inset ? ' card-inset' : ''} ${className}`.trim()} {...rest}>{children}</div>;
}

/** Card title row: title on the left, optional chip/hint on the right. */
export function CardHeader({ title, right }: { title: ReactNode; right?: ReactNode }) {
  return (
    <div className="card-h">
      <span className="ttl">{title}</span>
      {right}
    </div>
  );
}

/** Small uppercase section label. */
export function SectionLabel({ children, id, htmlFor }: { children: ReactNode; id?: string; htmlFor?: string }) {
  return htmlFor ? <label className="label" id={id} htmlFor={htmlFor}>{children}</label> : <div className="label" id={id}>{children}</div>;
}

/** Empty state: one muted line. */
export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
