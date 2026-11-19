import { createWriteStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

/**
 * Small pieces the cloud poster needs on a machine that has no engine, no browser login and no files of its own:
 * an access token made from a Google refresh token kept as a secret, and a download of the exported MP4 from Drive.
 * Neither secret ever appears in an error.
 */

/** A function that returns a valid Google access token, made from the refresh token and renewed a minute before it ends. */
export function refreshTokenProvider(o: { clientId: string; clientSecret: string; refreshToken: string; fetchFn?: typeof fetch; now?: () => number }): () => Promise<string> {
  const fetchFn = o.fetchFn ?? fetch;
  const now = o.now ?? Date.now;
  let cached: { token: string; expiresAt: number } | null = null;
  return async () => {
    if (cached && cached.expiresAt - 60_000 > now()) return cached.token;
    const res = await fetchFn('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: o.clientId, client_secret: o.clientSecret, refresh_token: o.refreshToken, grant_type: 'refresh_token' }).toString(),
    });
    const j = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
    if (!res.ok || !j.access_token) throw new Error(`Google refused to renew the login: ${j.error ?? res.status}${j.error_description ? ` (${j.error_description})` : ''}`);
    cached = { token: j.access_token, expiresAt: now() + (j.expires_in ?? 3600) * 1000 };
    return cached.token;
  };
}

/** Streams a Drive file to `dest` (never all of it in memory) and checks it arrived whole. */
export async function downloadDriveFile(o: { token: () => Promise<string>; fileId: string; dest: string; fetchFn?: typeof fetch }): Promise<{ path: string; size: number }> {
  const fetchFn = o.fetchFn ?? fetch;
  const res = await fetchFn(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(o.fileId)}?alt=media&supportsAllDrives=true`, {
    headers: { Authorization: `Bearer ${await o.token()}` },
  });
  if (!res.ok || !res.body) throw new Error(`Drive answered ${res.status} for the video file`);
  await pipeline(Readable.fromWeb(res.body as Parameters<typeof Readable.fromWeb>[0]), createWriteStream(o.dest));
  const size = (await stat(o.dest)).size;
  const expected = Number(res.headers.get('content-length') ?? size);
  if (size !== expected) throw new Error(`The download was cut short (${size} of ${expected} bytes)`);
  return { path: o.dest, size };
}
