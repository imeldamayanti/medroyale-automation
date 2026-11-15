import { Link } from 'react-router';
import { Icon } from './icons';

export type Crumb = { label: string; to?: string };

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb">
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`}>
              {i === 0 && <Icon name="home" size={18} />}
              {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span aria-current={last ? 'page' : undefined} className={last ? 'crumb-current' : undefined}>{c.label}</span>}
              {!last && <Icon name="chevron-right" size={16} className="crumb-sep" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
