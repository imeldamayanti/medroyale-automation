import type { Video } from '@mr/contracts';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AvatarStack, Card, EmptyState, Icon, StatusPill, Tabs } from '../components/ui';
import { useData } from '../data/DataProvider';
import { parsePlayers } from '../lib/players';
import { formatPostTime, postTimeLines } from '../lib/time';

const UPCOMING = new Set(['schedule_pending', 'scheduled', 'rendering', 'ready', 'posting']);
const NAME = { aamir: 'Aamir', imelda: 'Imelda' } as const;
const AXIS_START = 10;
const AXIS_HOURS = 14;
const TICKS = [10, 12, 14, 16, 18, 20, 22];

const dayId = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date(iso));
const ukHour = (iso: string) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return Number(p.hour) + Number(p.minute) / 60;
};
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;

/** The seven day ids (Monday first) of the week that holds `id` ("2026-11-14" → 09 … 15 Nov). */
function weekOf(id: string): { id: string; weekday: string; day: number }[] {
  const d = new Date(`${id}T12:00:00Z`);
  const monday = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 86_400_000);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(monday.getTime() + i * 86_400_000);
    return { id: x.toISOString().slice(0, 10), weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(x), day: x.getUTCDate() };
  });
}

function playersOf(v: Video): string[] {
  const { left, right } = parsePlayers(v.episode);
  return [left, right].filter(Boolean);
}

export function CalendarPage() {
  const data = useData();
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    data.listVideos().then((v) => setVideos(v.filter((x) => UPCOMING.has(x.status)).sort((a, b) => a.postAtUk.localeCompare(b.postAtUk))));
  }, [data]);

  const all = videos ?? [];
  const current = sel ?? (all[0] ? dayId(all[0].postAtUk) : null);
  const week = current ? weekOf(current) : [];
  const inWeek = all.filter((v) => week.some((d) => d.id === dayId(v.postAtUk)));
  const today = current ? inWeek.filter((v) => dayId(v.postAtUk) === current) : [];
  const month = current ? new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${current}T12:00:00Z`)) : '';

  return (
    <div className="stack" style={{ gap: 24 }}>
      <h1 className="sr-only">Calendar</h1>
      {!videos && <p className="muted">Loading…</p>}
      {videos?.length === 0 && <EmptyState>Nothing scheduled yet.</EmptyState>}
      {current && (
        <>
          <div className="page-head">
            <h2>Timeline</h2>
            <span className="mpill"><Icon name="calendar" size={18} />{month}</span>
            <span className="sp" />
            <span className="small muted">Upcoming posts to @medroyaleuk. Times show UK first, then WITA (UTC+8).</span>
          </div>
          <Tabs
            variant="day"
            label="Days of the week"
            value={current}
            onChange={setSel}
            items={week.map((d) => ({ id: d.id, label: d.weekday, day: ordinal(d.day), dot: all.some((v) => dayId(v.postAtUk) === d.id) }))}
          />
          <Card flush>
            <div className="axis" style={{ height: Math.max(236, 56 + today.length * 84) }} role="tabpanel" aria-labelledby={`tab-${current}`}>
              {TICKS.map((h) => {
                const left = ((h - AXIS_START) / AXIS_HOURS) * 100;
                return (
                  <span key={h}>
                    <span className="tk" style={{ left: `${left}%` }} />
                    <span className="tkl" style={{ left: `${left}%` }}>{`${h}:00`}</span>
                  </span>
                );
              })}
              {today.map((v, i) => {
                const pct = Math.min(100, Math.max(0, ((ukHour(v.postAtUk) - AXIS_START) / AXIS_HOURS) * 100));
                const players = playersOf(v);
                return (
                  <Link key={v.videoId} to={`/videos/${v.videoId}/schedule`} className="pbar" style={{ left: `min(${pct}%, calc(100% - 440px))`, top: 56 + i * 84 }}>
                    {players.length > 0 && <AvatarStack names={players} size={32} />}
                    <span className="tx">
                      <span className="small b6">{v.hookText}</span>
                      <span className="cap muted tn">{postTimeLines(v.postAtUk).times}</span>
                    </span>
                    <StatusPill status={v.status} />
                  </Link>
                );
              })}
              {today.length === 0 && <p className="empty" style={{ position: 'absolute', left: 0, right: 0, top: 72 }}>Nothing scheduled on this day.</p>}
            </div>
            <div className="axis-note">
              <Icon name="info" size={16} className="muted" />
              <span className="cap muted">Axis shows UK time, 10:00 to 24:00.</span>
            </div>
          </Card>
          <div className="stack" style={{ gap: 12 }}>
            <h2>This week</h2>
            <Card flush>
              <div className="tbl-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Players</th><th>Hook</th><th>UK, then WITA</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {inWeek.map((v) => (
                      <tr key={v.videoId}>
                        <td>
                          <Link to={`/videos/${v.videoId}/schedule`} className="row nowrap" style={{ color: 'inherit' }}>
                            {playersOf(v).length > 0 && <AvatarStack names={playersOf(v)} size={32} />}
                            <span className="b6">{v.episode}</span>
                          </Link>
                        </td>
                        <td>{v.hookText}</td>
                        <td className="tn">{formatPostTime(v.postAtUk)}</td>
                        <td>
                          <div className="row" style={{ gap: 8 }}>
                            <StatusPill status={v.status} />
                            <span className="cap muted">{v.scheduleApprovedBy ? `approved by ${NAME[v.scheduleApprovedBy]}` : 'not approved yet'}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
