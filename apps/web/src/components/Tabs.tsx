import type { ReactNode } from 'react';

export type TabItem = { id: string; label: ReactNode; badge?: ReactNode; /** Day variant: small number chip after the label. */ day?: ReactNode; dot?: boolean };

/** Underlined tabs (`day` = the reference's Timeline day strip). Controlled; arrow keys move between tabs. */
export function Tabs({ items, value, onChange, label, variant = 'line' }: { items: TabItem[]; value: string | null; onChange(id: string): void; label: string; variant?: 'line' | 'day' }) {
  const move = (i: number, d: number) => {
    const next = items[(i + d + items.length) % items.length];
    if (next) {
      onChange(next.id);
      requestAnimationFrame(() => document.getElementById(`tab-${next.id}`)?.focus());
    }
  };
  const day = variant === 'day';
  return (
    <div role="tablist" aria-label={label} className={day ? 'dtabs' : 'tabs'}>
      {items.map((t, i) => (
        <button
          key={t.id}
          id={`tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          className={day ? 'dtab' : 'tab'}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); move(i, 1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); move(i, -1); }
          }}
        >
          {day ? <span className="lb">{t.label}</span> : t.label}
          {day && t.day !== undefined && <span className="dn">{t.day}</span>}
          {day && t.dot && <span className="cnt" aria-label="has posts" role="img" />}
          {!day && t.badge !== undefined && <span className="tab-badge">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}
