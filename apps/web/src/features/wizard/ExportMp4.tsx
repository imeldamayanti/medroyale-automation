import type { Edl, StyleId } from '@mr/contracts';
import { useEffect, useRef, useState } from 'react';
import { Banner, Button, Icon } from '../../components/ui';
import { driveFileUrl, editedUploadPercent, sendEditedToDrive } from '../../data/driveApi';
import { engine, type ExportStatus } from '../../data/engine';

type Props = {
  engineId?: string;
  /** The saved video, so the MP4 can be sent to Drive and its record gets the Drive id. */
  videoId?: string;
  /** The Drive id the video already has for an exported reel. */
  finalDriveId?: string;
  /** The edit and style to render with the editor's export. Not needed when `startExport` does the rendering. */
  edl?: Edl;
  styleId?: StyleId;
  /** Starts the render itself (a trial reel has no edit to send). `engineId` is then the id the export is saved under. */
  startExport?: () => Promise<void>;
  /**
   * Giving this puts the card in one-button mode: a single main button (Render MP4, then Download MP4, and Render again once this
   * key has changed since the render) plus a player for the rendered reel. Without it the card keeps its separate Export and Download.
   */
  settingsKey?: string;
  pollMs?: number;
};

type Drive = { state: 'idle' } | { state: 'sending'; percent: number | null } | { state: 'saved'; id: string | null };

/**
 * Renders the current edit to a 1080×1920 MP4 on this Mac (HyperFrames). When it is done the editor chooses:
 * Download the file, and/or Send it to the Google Drive folder edited-video.
 */
export function ExportMp4({ engineId, videoId, finalDriveId, edl, styleId, startExport, settingsKey, pollMs = 3000 }: Props) {
  const [status, setStatus] = useState<ExportStatus | null>(null);
  // The settings the file on this Mac was rendered with: the ones from when the card opened, then the ones of each render started here.
  const [renderedKey, setRenderedKey] = useState(settingsKey);
  const [error, setError] = useState<string | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [drive, setDrive] = useState<Drive>(finalDriveId ? { state: 'saved', id: finalDriveId } : { state: 'idle' });
  const [polling, setPolling] = useState(false);
  const alive = useRef(true);
  // Set true on every mount: React StrictMode (dev) unmounts and mounts again, and a cleanup-only flag would stay false.
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);

  // An export from before (or before a refresh) is still there to download and send.
  useEffect(() => {
    if (!engineId) return;
    engine.exportStatus(engineId).then(
      (s) => {
        if (!alive.current || !s) return;
        setStatus((cur) => cur ?? s);
        if (s.state === 'rendering') setPolling(true); // started elsewhere (e.g. by Approve): follow it
      },
      () => undefined,
    );
  }, [engineId]);

  useEffect(() => {
    if (!polling || !engineId) return;
    const id = setInterval(async () => {
      try {
        const s = await engine.exportStatus(engineId);
        if (!alive.current) return;
        setStatus(s);
        if (s.state !== 'rendering') setPolling(false);
      } catch (e) {
        if (alive.current) setError(e instanceof Error ? e.message : String(e));
      }
    }, pollMs);
    return () => clearInterval(id);
  }, [polling, engineId, pollMs]);

  const sending = drive.state === 'sending';
  useEffect(() => {
    if (!sending || !videoId) return;
    const id = setInterval(async () => {
      const percent = await editedUploadPercent(videoId);
      if (alive.current) setDrive((d) => (d.state === 'sending' ? { state: 'sending', percent } : d));
    }, pollMs);
    return () => clearInterval(id);
  }, [sending, videoId, pollMs]);

  const start = async () => {
    if (!engineId) return;
    setError(null);
    setDriveError(null);
    setDrive({ state: 'idle' }); // a new export is a new file: the old Drive copy is not this one
    setStatus({ state: 'rendering', step: 'Starting…' });
    setRenderedKey(settingsKey);
    try {
      if (startExport) await startExport();
      else if (edl && styleId) await engine.exportReel(engineId, edl, styleId);
      else throw new Error('Nothing to export');
      setPolling(true);
    } catch (e) {
      setStatus(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const send = async () => {
    if (!videoId) return;
    setDriveError(null);
    setDrive({ state: 'sending', percent: null });
    try {
      const { driveId } = await sendEditedToDrive(videoId);
      if (alive.current) setDrive({ state: 'saved', id: driveId });
    } catch (e) {
      if (!alive.current) return;
      setDrive({ state: 'idle' });
      setDriveError(e instanceof Error ? e.message : String(e));
    }
  };

  const rendering = status?.state === 'rendering';
  const done = status?.state === 'done' && !!engineId;
  const failure = error ?? driveError ?? (status?.state === 'failed' ? (status.error ?? 'The export failed') : null);
  const oneButton = settingsKey !== undefined;
  const stale = oneButton && done && settingsKey !== renderedKey;
  const ready = done && !stale; // the file on this Mac matches what is on screen
  const took = status?.seconds ? ` (rendered in ${Math.max(1, Math.round(status.seconds / 60))} min)` : '';
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
        {/* Ready: Download is the button and a small "Render again" stays for a file made before this page was opened (its settings are not known here). */}
        <span style={{ display: 'inline-flex', order: oneButton && ready ? 9 : 0 }}>
          <Button variant={oneButton && ready ? 'ghost' : 'secondary'} size={oneButton && ready ? 'sm' : undefined} onClick={start} disabled={!engineId} loading={rendering} title={engineId ? 'Render this edit to an MP4 on this Mac (a 2-minute reel takes about 10 minutes)' : 'Needs a video uploaded to the local AI engine'}>
            {oneButton ? (stale || ready ? 'Render again' : 'Render MP4') : 'Export MP4'}
          </Button>
        </span>
        {rendering && <span className="small muted" aria-live="polite">{status.step}</span>}
        {stale && <span className="small muted">The hook or the box changed after this render.</span>}
        {done && engineId && (!oneButton || ready) && (
          <a className="btn btn-secondary" href={engine.exportUrl(engineId)} download>
            Download MP4{took}
          </a>
        )}
        {done && videoId && (!oneButton || ready) && (
          <Button variant="secondary" icon={<Icon name="upload" />} onClick={send} disabled={sending} loading={sending} title="Copies the MP4 to the Google Drive folder edited-video">
            Send to Google Drive
          </Button>
        )}
      </div>
      {oneButton && ready && engineId && (
        // The rendered reel itself, so it can be watched before it is posted. The version in the address keeps an old render out of the cache.
        <video controls playsInline preload="metadata" src={`${engine.exportUrl(engineId)}?v=${encodeURIComponent(status?.updatedAt ?? '')}`} style={{ width: 220, aspectRatio: '9 / 16', borderRadius: 8, background: '#000' }} />
      )}
      {drive.state === 'sending' &&<span className="small muted" aria-live="polite">Sending to Drive…{drive.percent !== null ? ` ${drive.percent}%` : ''}</span>}
      {drive.state === 'saved' && done && (
        <span className="small" aria-live="polite">
          Saved to Drive (folder edited-video).{' '}
          {drive.id && <a href={driveFileUrl(drive.id)} target="_blank" rel="noreferrer">Open in Drive</a>}
        </span>
      )}
      {failure && <Banner tone="error" role="alert">{failure}</Banner>}
    </div>
  );
}
