/** Initials for a person: "Dr Ash" → "A", "Dr Booth" → "B", "Imelda" → "IM", "Aamir" → "AA". Never a photo. */
export function initials(name: string): string {
  const parts = name.replace(/^dr\.?\s+/i, '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, name.trim().toLowerCase().startsWith('dr') ? 1 : 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

/** Initials on a blue circle. Aamir is the dark variant, everyone else the light one. Decorative unless `title` is given. */
export function Avatar({ name, size = 32, title }: { name: string; size?: number; title?: string }) {
  return (
    <span className={`av${name === 'Aamir' ? ' a' : ''}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} title={title} role={title ? 'img' : undefined} aria-label={title}>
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
