/** Initials for a person: "Dr Ash" → "A", "Dr Booth" → "B", "Imelda Dama" → "ID". Never a photo. */
export function initials(name: string): string {
  const parts = name.replace(/^dr\.?\s+/i, '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts.length === 1 ? parts[0]![0]!.toUpperCase() : (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

const TINTS = ['tint-0', 'tint-1', 'tint-2', 'tint-3'] as const;
const tintOf = (name: string) => TINTS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length]!;

/** Initials on a tinted circle (brand tints only). Decorative unless `title` is given. */
export function Avatar({ name, size = 32, title }: { name: string; size?: number; title?: string }) {
  return (
    <span className={`avatar ${tintOf(name)}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }} title={title} role={title ? 'img' : undefined} aria-label={title}>
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, size = 32, label }: { names: string[]; size?: number; label?: string }) {
  return (
    <span className="avatar-stack" role={label ? 'group' : undefined} aria-label={label}>
      {names.map((n) => <Avatar key={n} name={n} size={size} title={label ? n : undefined} />)}
    </span>
  );
}
