import type { ReactNode } from 'react';

export type TabItem = { id: string; label: ReactNode; badge?: ReactNode };

/** Underlined day / week tabs (reference "Timeline"). Controlled; arrow keys move between tabs. */
export function Tabs({ items, value, onChange, label }: { items: TabItem[]; value: string | null; onChange(id: string): void; label: string }) {
  const move = (i: number, d: number) => {
    const next = items[(i + d + items.length) % items.length];
    if (next) {
      onChange(next.id);
      requestAnimationFrame(() => document.getElementById(`tab-${next.id}`)?.focus());
    }
  };
  return (
    <div role="tablist" aria-label={label} className="tabs">
      {items.map((t, i) => (
        <button
          key={t.id}
          id={`tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          className="tab"
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); move(i, 1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); move(i, -1); }
          }}
        >
          {t.label}
          {t.badge !== undefined && <span className="tab-badge">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}
