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
