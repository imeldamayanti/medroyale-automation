function parts(d: Date, timeZone: string) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return { weekday: p.weekday, day: p.day, month: p.month, time: `${p.hour}:${p.minute}` };
}

/** "Tue 10 Nov · 18:00 UK · 02:00 WITA": Aamir reads UK time, Imelda reads WITA. */
export function formatPostTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const uk = parts(d, 'Europe/London');
  const wita = parts(d, 'Asia/Makassar');
  return `${uk.weekday} ${uk.day} ${uk.month} · ${uk.time} UK · ${wita.time} WITA`;
}

/** Same text as formatPostTime, split for narrow cards: { date: "Tue 10 Nov", times: "18:00 UK · 02:00 WITA" }. */
export function postTimeLines(iso: string): { date: string; times: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '—', times: '' };
  const uk = parts(d, 'Europe/London');
  const wita = parts(d, 'Asia/Makassar');
  return { date: `${uk.weekday} ${uk.day} ${uk.month}`, times: `${uk.time} UK · ${wita.time} WITA` };
}

/**
 * "2026-11-09" → "9 – 15 Nov 2026" (Monday to Sunday). A week that crosses a month or year
 * names the start's month (and year) too: "26 Oct – 1 Nov 2026", "28 Dec 2026 – 3 Jan 2027".
 */
export function weekRange(weekStart: string): string {
  const a = new Date(`${weekStart}T12:00:00Z`);
  if (Number.isNaN(a.getTime())) return weekStart;
  const b = new Date(a.getTime() + 6 * 86_400_000);
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(d);
  const sameYear = a.getUTCFullYear() === b.getUTCFullYear();
  const sameMonth = sameYear && a.getUTCMonth() === b.getUTCMonth();
  const start: Intl.DateTimeFormatOptions = sameMonth ? { day: 'numeric' } : sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' };
  return `${fmt(a, start)} – ${fmt(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

function londonParts(d: Date) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** ISO instant → "YYYY-MM-DDTHH:mm" as seen on a London clock (for <input type="datetime-local">). */
export function isoToUkWall(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : londonParts(d);
}

/** "YYYY-MM-DDTHH:mm" on a London clock → ISO instant (handles GMT/BST). */
export function ukWallToIso(wall: string): string {
  const guess = new Date(`${wall}:00.000Z`);
  if (Number.isNaN(guess.getTime())) return '';
  const shown = new Date(`${londonParts(guess)}:00.000Z`);
  return new Date(guess.getTime() - (shown.getTime() - guess.getTime())).toISOString();
}
