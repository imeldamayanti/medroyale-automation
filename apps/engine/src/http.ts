/** "bytes=100-" → { start, end } within a file of `size` bytes; null when absent or unsatisfiable. */
export function parseRange(header: string | undefined, size: number): { start: number; end: number } | null {
  const m = header?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m) return null;
  const start = m[1] ? Number(m[1]) : 0;
  const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
}

/** Seconds between frames shown to Claude: at least `every`, spread so there are at most `max` frames. */
export function frameInterval(durationS: number, every: number, max: number): number {
  return Math.max(every, Math.ceil(durationS / max));
}
