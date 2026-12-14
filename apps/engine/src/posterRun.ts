import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_DRIVE_FOLDER_URL, GOOGLE_TOKEN_FILE, BLOB_READ_WRITE_TOKEN, IG_ACCESS_TOKEN, IG_AUTOPOST, IG_MAX_LATE_HOURS } from './config';
import { createDrivePostStore } from './drivePostStore';
import { createGoogle } from './google';
import { createGoogleApi } from './googleApi';
import { folderIdFromUrl } from './googleStore';
import { createBlobHost } from './blobHost';
import { createIgPublisher } from './igPublish';
import { downloadDriveFile, refreshTokenProvider } from './posterKit';

/**
 * The poster, one pass: `pnpm --filter ./apps/engine poster`. Made to be run on a schedule (GitHub Actions, a cron job, any
 * server) so videos go out at their post time without the Mac being on. It reads the videos the Mac saved on Drive
 * (`_data`), posts every armed, approved, ready video whose time has come (exported MP4 from Drive → Instagram), and writes
 * the result to `_posted`. IG_AUTOPOST says off, dry-run (default) or live, as for the engine.
 *
 * Needs, as environment variables: IG_ACCESS_TOKEN, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_DRIVE_FOLDER_URL and
 * GOOGLE_REFRESH_TOKEN. On the Mac, without GOOGLE_REFRESH_TOKEN, it uses the engine's own Google login. Secrets are never printed.
 */
async function main(): Promise<number> {
  const rootFolderId = folderIdFromUrl(GOOGLE_DRIVE_FOLDER_URL);
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN ?? '';
  const missing = [
    !IG_ACCESS_TOKEN && 'IG_ACCESS_TOKEN',
    !GOOGLE_CLIENT_ID && 'GOOGLE_CLIENT_ID',
    !GOOGLE_CLIENT_SECRET && 'GOOGLE_CLIENT_SECRET',
    !rootFolderId && 'GOOGLE_DRIVE_FOLDER_URL',
  ].filter(Boolean);
  if (missing.length > 0) {
    console.log(`poster: missing ${missing.join(', ')}`);
    return 1;
  }

  const token = refreshToken
    ? refreshTokenProvider({ clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, refreshToken })
    : createGoogle({ clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, redirectUri: 'http://127.0.0.1/unused', tokenFile: GOOGLE_TOKEN_FILE }).accessToken;
  const api = createGoogleApi({ token });
  const dataFolderId = await api.drive.ensureFolder(rootFolderId!, '_data');
  const postedFolderId = await api.drive.ensureFolder(rootFolderId!, '_posted');
  const work = await mkdtemp(path.join(os.tmpdir(), 'poster-'));
  try {
    const publisher = createIgPublisher({
      token: IG_ACCESS_TOKEN,
      store: createDrivePostStore({ api: api.drive, dataFolderId, postedFolderId }),
      mode: IG_AUTOPOST,
      maxLateMs: IG_MAX_LATE_HOURS * 3600_000,
      host: BLOB_READ_WRITE_TOKEN ? createBlobHost(BLOB_READ_WRITE_TOKEN) : undefined,
      // Only a real post needs the file: a dry-run must not download 60 MB on every pass.
      findFile: async (v) => {
        if (!v.finalDriveId) return null;
        if (IG_AUTOPOST !== 'live') return { path: '', size: 0 };
        return downloadDriveFile({ token, fileId: v.finalDriveId, dest: path.join(work, `${v.videoId}.mp4`) });
      },
    });
    const decisions = await publisher.tick();
    console.log(`poster: ${IG_AUTOPOST}, ${decisions.length} video${decisions.length === 1 ? '' : 's'} looked at`);
    for (const d of decisions) console.log(`  ${d.videoId}  ${d.action}  ${d.postAtUk}${d.detail ? `  ${d.detail}` : ''}`);
    return decisions.some((d) => d.action === 'failed') ? 1 : 0;
  } finally {
    await rm(work, { recursive: true, force: true });
  }
}

main().then(
  (code) => process.exit(code),
  (e: unknown) => {
    const secrets = [IG_ACCESS_TOKEN, GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REFRESH_TOKEN ?? ''].filter(Boolean);
    console.log(`poster failed: ${secrets.reduce((m, s) => m.split(s).join('[secret]'), e instanceof Error ? e.message : String(e))}`);
    process.exit(1);
  },
);
