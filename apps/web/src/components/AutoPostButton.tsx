import { useCallback, useEffect, useState } from 'react';
import { postTimeLines } from '../lib/time';
import { Button } from './Button';
import { StatusChip } from './Chip';
import { Icon } from './icons';

export type PostStatus = {
  /** `off` = no Instagram token; `dry-run` = only says what it would post; `live` = posts for real. */
  mode: 'off' | 'dry-run' | 'live';
  armed: { videoId: string; hook: string; postAtUk: string; status: string }[];
  /** The engine has an Instagram token, so videos can be armed (the poster may be this Mac's or the cloud's). */
  canArm: boolean;
};
export type ArmResult = { changed: string[]; skippedLate: string[] };

const loadStatus = async (): Promise<PostStatus> => {
  const r = await fetch('/api/instagram/post-status');
  if (!r.ok) throw new Error(`Post status ${r.status}`);
  return (await r.json()) as PostStatus;
};

const armWeek = async (on: boolean): Promise<ArmResult> => {
  const r = await fetch('/api/instagram/arm', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ on }) });
  const body = (await r.json().catch(() => ({}))) as ArmResult & { error?: string };
  if (!r.ok) throw new Error(body.error ?? `Could not change auto-post (${r.status})`);
  return body;
};

/**
 * "Auto-post this week", at the top of the Scheduled column: one click arms every approved video of this UK week, and the engine
 * (or the cloud poster) then posts each one at its own post time. Hidden when there is no engine to ask (the demo) or no Instagram token.
 */
export function AutoPostButton({ load = loadStatus, arm = armWeek, pollMs = 8000 }: { load?: () => Promise<PostStatus>; arm?: (on: boolean) => Promise<ArmResult>; pollMs?: number }) {
  const [s, setS] = useState<PostStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const refresh = useCallback(() => load().then(setS, () => setS(null)), [load]);
  useEffect(() => {
    let live = true;
    const tick = () => load().then((v) => live && setS(v), () => live && setS(null));
    void tick();
    const id = pollMs > 0 ? setInterval(tick, pollMs) : undefined;
    return () => {
      live = false;
      if (id) clearInterval(id);
    };
  }, [load, pollMs]);

  if (!s || !s.canArm) return null;

  const change = async (on: boolean) => {
    setBusy(true);
    setNote(null);
    try {
      const r = await arm(on);
      const late = r.skippedLate.length ? ` ${r.skippedLate.length} too late to post.` : '';
      setNote(on ? (r.changed.length ? `${r.changed.length} video${r.changed.length === 1 ? '' : 's'} armed.${late}` : `Nothing new to arm.${late}`) : 'Switched off.');
      await refresh();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'Could not change auto-post');
    } finally {
      setBusy(false);
    }
  };

  const next = s.armed[0];
  return (
    <div className="autopost">
      {s.armed.length === 0 ? (
        <Button size="sm" icon={<Icon name="send" size={16} />} onClick={() => change(true)} loading={busy}>Auto-post this week</Button>
      ) : (
        <>
          <div className="row g8 nowrap">
            <StatusChip tone="success" icon="check">Auto-post on · {s.armed.length}</StatusChip>
            <Button variant="secondary" size="sm" onClick={() => change(false)} loading={busy}>Turn off</Button>
          </div>
          {next && <span className="cap muted">Next: {postTimeLines(next.postAtUk).date}, {postTimeLines(next.postAtUk).times.split(' · ')[0]}</span>}
        </>
      )}
      {s.mode === 'dry-run' && <span className="cap muted">Test mode: it only logs what it would post.</span>}
      {note && <span className="cap muted" role="status">{note}</span>}
    </div>
  );
}
