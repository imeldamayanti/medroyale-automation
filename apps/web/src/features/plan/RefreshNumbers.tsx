import { useEffect, useRef, useState } from 'react';
import { Button, Icon } from '../../components/ui';
import type { PlanSource, SyncStatus } from '../../data/planApi';

/**
 * "Refresh from Instagram": the engine copies every post's numbers from Instagram into Notion (IG Sources), then the
 * page reloads its data (onDone). The job runs on the engine, so it keeps going if the page is left; coming back shows
 * its progress again.
 */
export function RefreshNumbers({ source, onDone, pollMs = 1500 }: { source: PlanSource; onDone: () => void; pollMs?: number }) {
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** True once this page has seen the job running, so a finish seen here reloads the data (an old finish does not). */
  const watching = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** Polls again soon; set by the effect below, used by the button. */
  const restart = useRef<() => void>(() => {});
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!source.syncStatus) return;
    let alive = true;
    const poll = async () => {
      const s = await source.syncStatus!();
      if (!alive) return;
      setStatus(s);
      if (s.state === 'running') {
        watching.current = true;
        timer.current = setTimeout(poll, pollMs);
      } else if (watching.current) {
        watching.current = false;
        if (s.state === 'done') done.current();
      }
    };
    void poll();
    restart.current = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(poll, pollMs);
    };
    return () => {
      alive = false;
      clearTimeout(timer.current);
    };
  }, [source, pollMs]);

  if (!source.sync) return null;
  const running = status?.state === 'running';
  const start = async () => {
    setError(null);
    try {
      const s = await source.sync!();
      setStatus(s);
      watching.current = true;
      restart.current();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const note = error ?? (status?.state === 'error' || status?.state === 'unavailable' ? (status.error ?? null) : null);
  const finished = status?.state === 'done' && status.total > 0;
  return (
    <span className="row nowrap" style={{ gap: 12 }}>
      {note && <span className="small refresh-err" role="alert">{note}</span>}
      {finished && !note && (
        <span className="small muted" role="status">
          {status.updated} reels updated{status.created ? `, ${status.created} new` : ''}{status.failed ? `, ${status.failed} failed` : ''}
        </span>
      )}
      <Button variant="secondary" size="sm" loading={running} icon={<Icon name="redo" size={16} />} onClick={() => void start()} disabled={status?.state === 'unavailable'}>
        {running ? (status.total ? `Refreshing ${status.done}/${status.total}` : 'Refreshing…') : 'Refresh from Instagram'}
      </Button>
    </span>
  );
}
