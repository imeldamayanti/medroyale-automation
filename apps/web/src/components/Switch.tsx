import type { ReactNode } from 'react';

/** On/off switch (role="switch"). The label is the accessible name. */
export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange(next: boolean): void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" className="tg" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} />;
}

export type SegmentOption<T extends string> = { value: T; label: string; icon?: ReactNode; tone?: 'ok' | 'no' };

/** Segmented control: one pressed option; used for speaker, verdict and trial mode. */
export function Segmented<T extends string>({ options, value, onChange, label, disabled }: { options: SegmentOption<T>[]; value: T | null; onChange(v: T): void; label: string; disabled?: boolean }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className={o.tone ?? ''} aria-pressed={value === o.value} disabled={disabled} onClick={() => onChange(o.value)}>
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
