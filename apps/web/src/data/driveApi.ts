/** Send the exported MP4 of a video to the Drive folder edited-video. Waits until it is up (a big reel takes a minute or more). */
export async function sendEditedToDrive(videoId: string): Promise<{ driveId: string | null }> {
  let r: Response;
  try {
    r = await fetch('/api/google/send-edited', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ videoId }) });
  } catch {
    throw new Error('The engine is not running (pnpm dev), so nothing was sent.');
  }
  const j = (await r.json().catch(() => ({}))) as { driveId?: string | null; error?: string };
  if (r.status === 404) throw new Error(j.error || 'The engine that is running cannot send to Drive yet. Restart it (pnpm dev).');
  if (!r.ok) throw new Error(j.error || `Could not send to Drive (${r.status})`);
  return { driveId: j.driveId ?? null };
}

/** How far the edited video of this video has got on its way to Drive, in percent, or null when no upload is running. */
export async function editedUploadPercent(videoId: string): Promise<number | null> {
  try {
    const r = await fetch('/api/google/status');
    if (!r.ok) return null;
    const j = (await r.json()) as { uploads?: { videoId: string; kind?: string; state: string; sentBytes: number; totalBytes: number }[] };
    const u = j.uploads?.find((x) => x.videoId === videoId && x.kind === 'edited' && x.state === 'uploading');
    return u && u.totalBytes ? Math.round((u.sentBytes / u.totalBytes) * 100) : null;
  } catch {
    return null;
  }
}

export const driveFileUrl = (driveId: string) => `https://drive.google.com/file/d/${driveId}/view`;
