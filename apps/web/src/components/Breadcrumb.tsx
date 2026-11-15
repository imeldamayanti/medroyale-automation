import { Link } from 'react-router';
import { Icon, type IconName } from './icons';

export type Crumb = { label: string; to?: string; /** Icon for the current (last) crumb, drawn on a blue tile. */ icon?: IconName };

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`}>
              {last ? (
                <span className="cur" aria-current="page">
                  {c.icon && <span className="tile"><Icon name={c.icon} size={16} /></span>}
                  <span>{c.label}</span>
                </span>
              ) : (
                <Link to={c.to ?? '/'}>{i === 0 && <Icon name="home" size={18} />}<span>{c.label}</span></Link>
              )}
              {!last && <Icon name="chevron-right" size={16} className="sepi" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
