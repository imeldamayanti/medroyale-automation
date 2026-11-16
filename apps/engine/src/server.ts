import { randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, open, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { pipeline as pump } from 'node:stream/promises';
import { AUTOMATION_WORK_DIR, DATA_DIR, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_DRIVE_FOLDER_URL, GOOGLE_SHEET_URL, GOOGLE_TOKEN_FILE, IG_ACCESS_TOKEN, NOTION_ASSIGNMENTS_DB, NOTION_SOURCES_DB, NOTION_TOKEN, PORT } from './config';
import { parseRange } from './http';
import { createNotion, loadPlanData, PlanRowsSchema } from './notion';
import { createGoogle } from './google';
import { createGoogleApi } from './googleApi';
import { createGoogleStore, createMirroredStore, folderIdFromUrl, sheetIdFromUrl } from './googleStore';
import { createRawUploader } from './rawUpload';
import { reviseEdl, ReviseSchema } from './revise';
import { createFileStore, keepDriveIds, StoredVideoSchema } from './store';
import { getThumb } from './thumbs';
import { enqueueAnalysis, rawPath, readStatus, videoDir, writeStatus } from './pipeline';
import { markStale } from './stale';

const json = (res: http.ServerResponse, code: number, body: unknown) => {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};

async function readJson(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  let body = '';
  for await (const chunk of req) body += chunk;
  return body ? (JSON.parse(body) as Record<string, unknown>) : {};
}

const ID = /^[a-z0-9-]{6,40}$/;

/** Google login as the office account (for the Sheet and Drive). Null until GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are in .env. */
const google = GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
  ? createGoogle({ clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, redirectUri: `http://127.0.0.1:${PORT}/api/google/callback`, tokenFile: GOOGLE_TOKEN_FILE })
  : null;
const NOT_GOOGLE = 'Google is not set up. Put GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in web-editor/.env and restart the engine.';
const html = (res: http.ServerResponse, code: number, title: string, text: string) => {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  res.writeHead(code, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><body style="font:16px system-ui;max-width:520px;margin:15vh auto;padding:0 16px"><h2>${esc(title)}</h2><p>${esc(text)}</p></body>`);
};

/** The web app's video records: a folder here now, a Google Sheet later (see store.ts). */
const sheetId = sheetIdFromUrl(GOOGLE_SHEET_URL);
const rootFolderId = folderIdFromUrl(GOOGLE_DRIVE_FOLDER_URL);
/** The shared copy: a Videos tab in the Sheet plus a JSON record per video in the Drive folder. Off until Google is set up. */
const googleApi = google ? createGoogleApi({ token: () => google.accessToken() }) : null;
const googleStore = googleApi && sheetId && rootFolderId ? createGoogleStore({ api: googleApi, sheetId, rootFolderId }) : null;
/** Saves land in the local folder at once; the Google copy follows in the background and is retried when it fails. */
const store = createMirroredStore(createFileStore(path.join(DATA_DIR, 'store', 'videos')), googleStore);
const readBytes = async (file: string, start: number, end: number) => {
  const fh = await open(file, 'r');
  try {
    const buf = Buffer.alloc(end - start);
    await fh.read(buf, 0, end - start, start);
    return buf;
  } finally {
    await fh.close();
  }
};
/** Raw games go to the Drive folder _draft in the background, one at a time; the local file is only read. */
const rawUploader = googleApi && googleStore
  ? createRawUploader({
      api: googleApi.drive,
      store,
      draftFolderId: () => googleStore.draftFolderId(),
      findRaw: async (engineId) => {
        const file = await rawPath(engineId);
        return file ? { path: file, size: (await stat(file)).size } : null;
      },
      readBytes,
    })
  : null;
/** The finished export of an engine upload (export/reel.mp4 plus its status.json), or null when there is none. */
const findExport = async (engineId: string) => {
  const dir = path.join(videoDir(engineId), 'export');
  const status = JSON.parse(await readFile(path.join(dir, 'status.json'), 'utf8').catch(() => 'null')) as { state?: string; updatedAt?: string } | null;
  const info = status?.state === 'done' ? await stat(path.join(dir, 'reel.mp4')).catch(() => null) : null;
  if (!info || !status?.updatedAt) return null;
  return { path: path.join(dir, 'reel.mp4'), size: info.size, version: status.updatedAt.slice(0, 16).replace('T', ' ').replace(':', '.') };
};
/**
 * "Send to Google Drive" on the Export card: the exported reel goes to the Drive folder edited-video and its id lands on the
 * video as finalDriveId. Only when asked (POST /api/google/send-edited). A new export of the same video goes up as a new file
 * named with the export's time.
 */
const editedUploader = googleApi && googleStore
  ? createRawUploader({
      kind: 'edited',
      api: googleApi.drive,
      store,
      draftFolderId: () => googleStore.editedFolderId(),
      findRaw: findExport,
      readBytes,
    })
  : null;

/** Weekly plan source (temporary Notion). The token stays in this process and is never logged or returned. */
const notion = NOTION_TOKEN ? createNotion({ token: NOTION_TOKEN, sourcesDb: NOTION_SOURCES_DB, assignmentsDb: NOTION_ASSIGNMENTS_DB }) : null;
const NOT_CONNECTED = 'Notion is not connected. Put NOTION_TOKEN in web-editor/.env and restart the engine.';

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const parts = url.pathname.split('/').filter(Boolean);

    if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { ok: true, dataDir: DATA_DIR });

    // Google login: GET status, GET login (→ Google), GET callback (Google → here), POST disconnect
    if (parts[0] === 'api' && parts[1] === 'google') {
      if (req.method === 'GET' && parts[2] === 'status') {
        return json(res, 200, { configured: google !== null, sheetLinked: sheetId !== null, folderLinked: rootFolderId !== null, sync: store.syncStatus(), uploads: [...(rawUploader?.status() ?? []), ...(editedUploader?.status() ?? [])], ...(google ? await google.status() : { connected: false }) });
      }
      if (!google) return json(res, 503, { error: NOT_GOOGLE });
      if (req.method === 'GET' && parts[2] === 'login') {
        res.writeHead(302, { location: google.startLogin().url });
        return void res.end();
      }
      if (req.method === 'GET' && parts[2] === 'callback') {
        const denied = url.searchParams.get('error');
        if (denied) return html(res, 400, 'Google login cancelled', `Google said: ${denied}. Close this tab and try again from the app.`);
        try {
          const { email } = await google.finishLogin(url.searchParams.get('code') ?? '', url.searchParams.get('state') ?? '');
          return html(res, 200, 'Connected to Google', `${email ?? 'The account'} is connected. You can close this tab and go back to the app.`);
        } catch (e) {
          return html(res, 400, 'Google login failed', e instanceof Error ? e.message : String(e));
        }
      }
      // POST /api/google/sync → copy every video to the Sheet and Drive now (also done at start-up and every minute)
      if (req.method === 'POST' && parts[2] === 'sync') {
        await store.syncAll();
        await rawUploader?.enqueueMissing();
        void rawUploader?.flush();
        void editedUploader?.flush();
        return json(res, 200, { sync: store.syncStatus(), uploads: [...(rawUploader?.status() ?? []), ...(editedUploader?.status() ?? [])] });
      }
      // POST /api/google/send-edited { videoId } → { driveId } once the exported MP4 is on Drive (waits for the upload; progress is in /api/google/status)
      if (req.method === 'POST' && parts[2] === 'send-edited') {
        const videoId = String((await readJson(req)).videoId ?? '');
        const stored = await store.get(videoId).catch(() => null);
        if (!editedUploader || !googleStore) return json(res, 503, { error: 'The Google Sheet and Drive folder are not linked yet (see the Google card on the Board).' });
        if (!stored?.video.engineId) return json(res, 404, { error: 'This video has no upload on the engine' });
        if (!(await findExport(stored.video.engineId))) return json(res, 409, { error: 'Export the MP4 first, then send it to Drive.' });
        editedUploader.enqueue(videoId);
        await editedUploader.flush();
        const failed = editedUploader.status().find((u) => u.videoId === videoId && u.state === 'failed');
        if (failed) return json(res, 502, { error: `The upload to Drive failed: ${failed.error ?? 'unknown error'}. It will be tried again.` });
        return json(res, 200, { driveId: (await store.get(videoId))?.video.finalDriveId ?? null });
      }
      if (req.method === 'POST' && parts[2] === 'disconnect') {
        await google.disconnect();
        return json(res, 200, { connected: false });
      }
    }

    // Video records: GET /api/store/videos, GET /api/store/videos/:id, PUT /api/store/videos/:id { video, hooks }
    if (parts[0] === 'api' && parts[1] === 'store' && parts[2] === 'videos') {
      if (req.method === 'GET' && parts.length === 3) return json(res, 200, await store.list());
      if (req.method === 'GET' && parts.length === 4) {
        const one = await store.get(parts[3]!);
        return one ? json(res, 200, one) : json(res, 404, { error: 'Unknown video' });
      }
      if (req.method === 'PUT' && parts.length === 4) {
        const parsed = StoredVideoSchema.safeParse(await readJson(req));
        if (!parsed.success) return json(res, 400, { error: 'Not a valid video record' });
        if (parsed.data.video.videoId !== parts[3]) return json(res, 400, { error: 'The id in the URL and in the record differ' });
        // The web app's copy may be older than what the uploaders wrote (Drive ids): keep those.
        const saved = await store.put(keepDriveIds(parsed.data, await store.get(parts[3]!)));
        if (rawUploader && saved.video.engineId && !saved.video.rawDriveId) rawUploader.enqueue(saved.video.videoId);
        return json(res, 200, saved);
      }
    }

    // GET /api/thumb/:id?code=XYZ → a JPEG of the reel for the Weekly plan table (cache, Instagram, or a frame of the local source video)
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'thumb' && parts[2]) {
      const img = await getThumb(parts[2], url.searchParams.get('code') ?? '', { cacheDir: path.join(DATA_DIR, 'thumbs'), workDir: AUTOMATION_WORK_DIR, igToken: IG_ACCESS_TOKEN });
      if (!img) return json(res, 404, { error: 'No picture for this reel' });
      res.writeHead(200, { 'content-type': 'image/jpeg', 'content-length': img.length, 'cache-control': 'public, max-age=86400' });
      return void res.end(img);
    }

    // Weekly plan: GET status, GET plan-data (reels + plan rows), POST plan { rows } → writes Change rows
    if (req.method === 'GET' && url.pathname === '/api/notion/status') return json(res, 200, { configured: notion !== null });
    if (req.method === 'GET' && url.pathname === '/api/notion/plan-data') {
      if (!notion) return json(res, 503, { error: NOT_CONNECTED });
      return json(res, 200, await loadPlanData(notion));
    }
    if (req.method === 'POST' && url.pathname === '/api/notion/plan') {
      if (!notion) return json(res, 503, { error: NOT_CONNECTED });
      const rows = PlanRowsSchema.safeParse((await readJson(req)).rows);
      if (!rows.success) return json(res, 400, { error: 'Need 1 to 8 valid plan rows' });
      return json(res, 200, { results: await notion.writePlan(rows.data) });
    }

    // POST /api/revise { edl, instruction, durationS } → { edl, note } (Claude, ~10-30 s). "Ask for a change" on the edit step.
    if (req.method === 'POST' && url.pathname === '/api/revise') {
      const body = ReviseSchema.safeParse(await readJson(req));
      if (!body.success) return json(res, 400, { error: 'Need the current edit, a request of up to 500 characters and the video length' });
      return json(res, 200, await reviseEdl(body.data));
    }

    // POST /api/videos?name=raw.mp4  (body = the raw file bytes)
    if (req.method === 'POST' && url.pathname === '/api/videos') {
      const ext = (path.extname(url.searchParams.get('name') ?? '') || '.mp4').toLowerCase().replace(/[^.a-z0-9]/g, '');
      const id = `${Date.now().toString(36)}-${randomUUID().slice(0, 6)}`;
      await mkdir(videoDir(id), { recursive: true });
      await pump(req, createWriteStream(path.join(videoDir(id), `raw${ext}`)));
      await writeFile(path.join(videoDir(id), 'status.json'), JSON.stringify({ state: 'uploaded', step: 'Uploaded', updatedAt: new Date().toISOString() }));
      return json(res, 201, { id, src: `/media/${id}` });
    }

    // POST /api/videos/:id/analyze  { episode, postedHooks }
    if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'analyze' && ID.test(parts[2] ?? '')) {
      const body = await readJson(req);
      const pastHooks = Array.isArray(body.pastHooks)
        ? body.pastHooks.map((h: { text?: unknown; views?: unknown; retention3s?: unknown }) => ({ text: String(h.text ?? ''), views: Number(h.views ?? 0), retention3s: h.retention3s === undefined ? undefined : Number(h.retention3s) }))
        : [];
      void enqueueAnalysis(parts[2]!, { episode: String(body.episode ?? ''), postedHooks: Array.isArray(body.postedHooks) ? body.postedHooks.map(String) : [], pastHooks, fresh: body.fresh === true });
      return json(res, 202, { queued: true });
    }

    // GET /api/videos/:id/status
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'status' && ID.test(parts[2] ?? '')) {
      const s = await readStatus(parts[2]!);
      return s ? json(res, 200, s) : json(res, 404, { error: 'Unknown video' });
    }

    // GET /media/:id  (Range support so the player can seek)
    if (req.method === 'GET' && parts[0] === 'media' && ID.test(parts[1] ?? '')) {
      const file = await rawPath(parts[1]!);
      if (!file) return json(res, 404, { error: 'Unknown video' });
      const { size } = await stat(file);
      const range = parseRange(req.headers.range, size);
      const type = file.endsWith('.mov') ? 'video/quicktime' : 'video/mp4';
      if (range) {
        res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${range.start}-${range.end}/${size}`, 'content-length': range.end - range.start + 1 });
        return void createReadStream(file, range).pipe(res);
      }
      res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
      return void createReadStream(file).pipe(res);
    }

    json(res, 404, { error: 'Not found' });
  } catch (e) {
    json(res, 500, { error: e instanceof Error ? e.message : String(e) });
  }
});

async function recoverStaleJobs() {
  const ids = await readdir(path.join(DATA_DIR, 'videos')).catch(() => [] as string[]);
  for (const id of ids) {
    const s = await readStatus(id);
    const fixed = s && markStale(s);
    if (fixed) {
      await writeStatus(id, fixed);
      console.log(`marked interrupted job ${id} as failed`);
    }
  }
}

void recoverStaleJobs().then(() =>
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`engine on http://127.0.0.1:${PORT} · data in ${DATA_DIR}`);
    if (googleStore) {
      // Copy what is already saved, then retry anything that failed every minute.
      void store.syncAll();
      void rawUploader?.enqueueMissing().then(() => rawUploader.flush());
      setInterval(() => {
        void store.flush();
        void rawUploader?.flush();
        void editedUploader?.flush(); // a send that failed is tried again
      }, 60_000).unref();
    }
  }),
);
