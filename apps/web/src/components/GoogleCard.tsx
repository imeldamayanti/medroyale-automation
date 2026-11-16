import { useEffect, useState } from 'react';
import { Banner } from './Banner';
import { Card } from './Card';
import { StatusChip } from './Chip';

export type GoogleStatus = {
  configured: boolean;
  connected: boolean;
  email?: string;
  sheetLinked?: boolean;
  folderLinked?: boolean;
  sync?: { enabled: boolean; pending: number; lastError: string | null; lastSyncedAt: string | null };
  uploads?: { videoId: string; kind?: 'edited'; state: 'waiting' | 'uploading' | 'done' | 'failed'; sentBytes: number; totalBytes: number; error?: string }[];
};

const fetchStatus = async (): Promise<GoogleStatus> => {
  const r = await fetch('/api/google/status');
  if (!r.ok) throw new Error(`Google status ${r.status}`);
  return (await r.json()) as GoogleStatus;
};

const ukTime = (iso: string) => `${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Europe/London' }).format(new Date(iso))} UK`;

/**
 * Where the videos are kept, in plain words: only on this Mac, or also in the shared Google Sheet and Drive.
 * Shows who is connected, whether the copy is up to date, and how far a raw video upload has got.
 */
export function GoogleCard({ load = fetchStatus, pollMs = 4000 }: { load?: () => Promise<GoogleStatus>; pollMs?: number }) {
  const [s, setS] = useState<GoogleStatus | null>(null);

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

  if (!s) return null;

  if (!s.configured) {
    return (
      <Banner tone="info" title="Saved on this Mac only">
        To share videos with the team through Google Drive and a Sheet, add the Google keys to .env (see .env.example) and restart the engine.
      </Banner>
    );
  }

  if (!s.connected) {
    return (
      <Banner tone="warn" title="Google is not connected">
        <span>Sign in with the office account to copy videos to the shared Sheet and Drive. </span>
        <a className="btn btn-secondary btn-sm" href="/api/google/login" target="_blank" rel="noreferrer">Connect Google</a>
      </Banner>
    );
  }

  const sync = s.sync;
  const active = (s.uploads ?? []).filter((u) => u.state !== 'done');
  return (
    <Card>
      <div className="row sb" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div className="row g8">
          <StatusChip tone="success" icon="check">Connected to Google</StatusChip>
          {s.email && <span className="small muted">{s.email}</span>}
        </div>
        <span className="small muted">
          {sync && sync.pending > 0
            ? `Copying ${sync.pending} video${sync.pending === 1 ? '' : 's'} to Google…`
            : sync?.lastSyncedAt
              ? `All videos are copied to the Sheet and Drive. Last copy ${ukTime(sync.lastSyncedAt)}.`
              : 'Nothing to copy yet.'}
        </span>
      </div>
      {(s.sheetLinked === false || s.folderLinked === false) && (
        <Banner tone="warn">Add {s.sheetLinked === false ? 'GOOGLE_SHEET_URL' : ''}{s.sheetLinked === false && s.folderLinked === false ? ' and ' : ''}{s.folderLinked === false ? 'GOOGLE_DRIVE_FOLDER_URL' : ''} to .env and restart the engine, so videos have somewhere to go.</Banner>
      )}
      {sync?.lastError && <Banner tone="error" role="alert">The last copy to Google failed: {sync.lastError}. The engine will retry every minute; nothing is lost.</Banner>}
      {active.map((u) => (
        <p key={u.videoId} className="small muted" style={u.state === 'failed' ? { color: 'var(--bad-ink)' } : undefined}>
          {u.state === 'failed'
            ? `${u.kind === 'edited' ? 'Edited' : 'Raw'} video ${u.videoId} did not reach Drive: ${u.error ?? 'unknown error'}. It will be retried.`
            : `Uploading ${u.kind === 'edited' ? 'edited' : 'raw'} video ${u.videoId} to Drive: ${u.totalBytes ? Math.round((u.sentBytes / u.totalBytes) * 100) : 0}%`}
        </p>
      ))}
    </Card>
  );
}
