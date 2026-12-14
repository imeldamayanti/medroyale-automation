import { randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, open, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { pipeline as pump } from 'node:stream/promises';
import { AUTOMATION_WORK_DIR, DATA_DIR, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_DRIVE_FOLDER_URL, GOOGLE_SHEET_URL, GOOGLE_TOKEN_FILE, IG_ACCESS_TOKEN, NOTION_ASSIGNMENTS_DB, NOTION_SOURCES_DB, NOTION_TOKEN, PORT } from './config';
import { EdlSchema, StyleIdSchema } from '@mr/contracts';
import { exportFile, exportReel, exportTrial, readExportStatus, renderStill, stillFile } from './export';
import { parseRange } from './http';
import { createNotion, loadPlanData, PlanRowsSchema } from './notion';
import { createGoogle } from './google';
import { armWeek } from './autoPost';
import { pullPosted } from './drivePostStore';
import { GH_DISPATCH_TOKEN, IG_AUTOPOST, IG_MAX_LATE_HOURS, POSTER_REF, POSTER_REPO, POSTER_WORKFLOW, QSTASH_TOKEN, QSTASH_URL } from './config';
import { createIgPublisher } from './igPublish';
import { createQStash, createWaker, dispatchTarget } from './wakeups';
import { createIgSync } from './igSync';
import { HookRewriteSchema, rewriteHooks } from './hookWriter';
import { createGoogleApi } from './googleApi';
import { createGoogleStore, createMirroredStore, folderIdFromUrl, sheetIdFromUrl } from './googleStore';
import { approvedForExport, createRawUploader } from './rawUpload';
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
      // A trial reel has no upload on the engine: its export sits under its own video id.
      fileKey: (v) => v.engineId ?? (v.trial ? v.videoId : undefined),
      readBytes,
    })
  : null;

/** Plan step 7: the final MP4 of an approved video goes to Drive by itself; the upload then marks it ready (markReady). */
const sendIfApproved = async (exportId: string): Promise<void> => {
  const videoId = approvedForExport(await store.list(), exportId);
  if (videoId && editedUploader) editedUploader.enqueue(videoId);
};

/** Weekly plan source (temporary Notion). The token stays in this process and is never logged or returned. */
const notion = NOTION_TOKEN ? createNotion({ token: NOTION_TOKEN, sourcesDb: NOTION_SOURCES_DB, assignmentsDb: NOTION_ASSIGNMENTS_DB }) : null;
/** "Refresh from Instagram": Instagram numbers → Notion IG Sources. Needs both tokens. */
const igSync = notion && IG_ACCESS_TOKEN ? createIgSync({ token: IG_ACCESS_TOKEN, notion }) : null;
/** Auto-post: a ready, approved video goes to Instagram as a trial reel when its time comes. IG_AUTOPOST says off, dry-run (default) or live. */
const igPublisher = IG_ACCESS_TOKEN
  ? createIgPublisher({
      token: IG_ACCESS_TOKEN,
      store,
      mode: IG_AUTOPOST,
      maxLateMs: IG_MAX_LATE_HOURS * 3600_000,
      findFile: async (v) => {
        const key = v.engineId ?? (v.trial ? v.videoId : undefined);
        const file = key ? await findExport(key) : null;
        return file ? { path: file.path, size: file.size } : null;
      },
    })
  : null;
/** Wake-ups: QStash runs the cloud poster at each armed video's post time (no cron checking every few minutes). */
const waker =
  QSTASH_TOKEN && GH_DISPATCH_TOKEN
    ? createWaker({
        file: path.join(DATA_DIR, 'qstash-wakeups.json'),
        qstash: createQStash({ token: QSTASH_TOKEN, baseUrl: QSTASH_URL }),
        target: dispatchTarget({ repo: POSTER_REPO, workflow: POSTER_WORKFLOW, ref: POSTER_REF, token: GH_DISPATCH_TOKEN }),
        maxLateMs: IG_MAX_LATE_HOURS * 3600_000,
        videos: async () => (await store.list()).map((s) => s.video),
        log: (m) => console.log([QSTASH_TOKEN, GH_DISPATCH_TOKEN].reduce((t, s) => t.split(s).join('[token]'), m)),
      })
    : null;
const NO_IG_SYNC = 'Refresh needs IG_ACCESS_TOKEN and NOTION_TOKEN in web-editor/.env. Add them and restart the engine.';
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
        const exportId = stored?.video.engineId ?? (stored?.video.trial ? videoId : undefined);
        if (!exportId) return json(res, 404, { error: 'This video has no upload on the engine' });
        if (!(await findExport(exportId))) return json(res, 409, { error: 'Export the MP4 first, then send it to Drive.' });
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
    // GET status / POST start: Instagram numbers → Notion IG Sources, in the background (about 1-2 minutes)
    if (url.pathname === '/api/instagram/sync' && (req.method === 'GET' || req.method === 'POST')) {
      if (!igSync) return json(res, req.method === 'GET' ? 200 : 503, req.method === 'GET' ? { state: 'unavailable', error: NO_IG_SYNC } : { error: NO_IG_SYNC });
      return json(res, 200, req.method === 'POST' ? igSync.start() : igSync.status());
    }

    // GET /api/instagram/post-status → { mode, lastTickAt, decisions }: what auto-post did, or would do, on its last pass.
    if (req.method === 'GET' && url.pathname === '/api/instagram/post-status') {
      const armed = (await store.list())
        .map((s) => s.video)
        .filter((v) => v.autoPost && !v.igMediaId && v.status !== 'posted' && v.status !== 'measured')
        .sort((a, b) => a.postAtUk.localeCompare(b.postAtUk))
        .map((v) => ({ videoId: v.videoId, hook: v.hookText, postAtUk: v.postAtUk, status: v.status }));
      // canArm: the button works whenever there is an Instagram token, even when this Mac's own poster is off (the cloud poster posts).
      return json(res, 200, { ...(igPublisher ? igPublisher.status() : { mode: 'off', lastTickAt: null, decisions: [], note: 'Auto-post needs IG_ACCESS_TOKEN in web-editor/.env.' }), armed, canArm: Boolean(igPublisher), wakeups: waker ? waker.status() : null });
    }

    // POST /api/instagram/arm { on } → "Upload otomatis": arm (or disarm) this UK week's approved videos; each is then posted at its post time.
    if (req.method === 'POST' && url.pathname === '/api/instagram/arm') {
      if (!igPublisher) return json(res, 503, { error: 'Auto-post needs IG_ACCESS_TOKEN in web-editor/.env. Add it and restart the engine.' });
      const result = await armWeek({ store, now: new Date(), maxLateMs: IG_MAX_LATE_HOURS * 3600_000, on: (await readJson(req)).on !== false });
      void igPublisher.tick().catch(() => undefined);
      // Book (or cancel) the cloud poster's wake-ups now, not at the next minute.
      void waker?.sync().catch(() => undefined);
      return json(res, 200, result);
    }

    // POST /api/hooks/rewrite { context, current?, instruction?, used?, n? } → { hooks: [{ text, reason }] } (Claude, ~10-30 s)
    if (req.method === 'POST' && url.pathname === '/api/hooks/rewrite') {
      const body = HookRewriteSchema.safeParse(await readJson(req));
      if (!body.success) return json(res, 400, { error: 'Need the reel context, and at most 5 hooks' });
      return json(res, 200, { hooks: await rewriteHooks(body.data) });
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

    // POST /api/videos/:id/export  { edl, styleId }  → renders the edit to an MP4 in the background
    if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'export' && ID.test(parts[2] ?? '')) {
      const body = await readJson(req);
      const edl = EdlSchema.safeParse(body.edl);
      const style = StyleIdSchema.safeParse(body.styleId);
      if (!edl.success || !style.success) return json(res, 400, { error: 'Need a valid edl and styleId' });
      exportReel(parts[2]!, edl.data, style.data)
        .then(() => sendIfApproved(parts[2]!))
        .catch((e) => console.log(`export ${parts[2]} failed: ${e instanceof Error ? e.message : e}`));
      return json(res, 202, { queued: true });
    }

    // POST /api/videos/:id/still { edl, styleId } → { url } once the first frame (0.5 s, 1080×1920 PNG) is made, about 5 s.
    if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'still' && ID.test(parts[2] ?? '')) {
      const body = await readJson(req);
      const edl = EdlSchema.safeParse(body.edl);
      const style = StyleIdSchema.safeParse(body.styleId);
      if (!edl.success || !style.success) return json(res, 400, { error: 'Need a valid edl and styleId' });
      try {
        await renderStill(parts[2]!, edl.data, style.data);
        return json(res, 200, { url: `/api/videos/${parts[2]}/still?v=${Date.now()}` });
      } catch (e) {
        return json(res, 500, { error: e instanceof Error ? e.message : String(e) });
      }
    }
    // GET /api/videos/:id/still → the PNG (under /api so the web dev proxy already passes it)
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'still' && ID.test(parts[2] ?? '')) {
      const png = await readFile(stillFile(parts[2]!)).catch(() => null);
      if (!png) return json(res, 404, { error: 'No first frame yet' });
      res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-store' });
      return void res.end(png);
    }

    // POST /api/videos/:id/export-trial  { reelCode, hookText, rank, styleId }  → renders a trial reel (the reel already on Instagram + the new hook)
    // in the background. :id is the video's own id; status and download work as for any export.
    if (req.method === 'POST' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'export-trial' && ID.test(parts[2] ?? '')) {
      const body = await readJson(req);
      const style = StyleIdSchema.safeParse(body.styleId);
      const reelCode = String(body.reelCode ?? '');
      const hookText = String(body.hookText ?? '').trim();
      const rank = Number(body.rank);
      // Optional: where the hook box sits (% of the frame), to cover the title baked into the reel.
      const hookBox = body.hookTop === undefined && body.hookHeight === undefined && body.hookSize === undefined ? undefined : { top: Number(body.hookTop), height: Number(body.hookHeight), size: Number(body.hookSize) };
      const boxOk = !hookBox || (hookBox.top >= 0 && hookBox.top <= 90 && hookBox.height > 0 && hookBox.height <= 90 && hookBox.size >= 2 && hookBox.size <= 20);
      if (!style.success || !/^[A-Za-z0-9_-]{6,40}$/.test(reelCode) || !hookText || hookText.length > 200 || !Number.isInteger(rank) || rank < 1 || rank > 8 || !boxOk) {
        return json(res, 400, { error: 'Need reelCode, hookText (up to 200 characters), rank 1 to 8, styleId, and hookTop/hookHeight (0 to 90) with hookSize (2 to 20) if given' });
      }
      // The reel's ig_media_id comes from the saved record, so a reel missing from automation/work can be downloaded from Instagram.
      const reelId = (await store.get(parts[2]!).catch(() => null))?.video.trial?.reelId;
      exportTrial(parts[2]!, { workDir: AUTOMATION_WORK_DIR, reelCode, hookText, rank, styleId: style.data, hookBox, reelId, cacheDir: path.join(DATA_DIR, 'sources'), igToken: IG_ACCESS_TOKEN })
        .then(() => sendIfApproved(parts[2]!))
        .catch(async (e) => {
        const error = e instanceof Error ? e.message : String(e);
        console.log(`export ${parts[2]} failed: ${error}`);
        // Problems found before the render starts (no source file, busy) leave no status behind: record them so the page can show why.
        if ((await readExportStatus(parts[2]!))?.state !== 'rendering') {
          await mkdir(videoDir(parts[2]!) + '/export', { recursive: true });
          await writeFile(path.join(videoDir(parts[2]!), 'export', 'status.json'), JSON.stringify({ state: 'failed', step: 'Failed', error, updatedAt: new Date().toISOString() }));
        }
      });
      return json(res, 202, { queued: true });
    }

    // GET /api/videos/:id/export  → { state, step, ... } ; GET /export/:id  → the MP4
    if (req.method === 'GET' && parts[0] === 'api' && parts[1] === 'videos' && parts[3] === 'export' && ID.test(parts[2] ?? '')) {
      const s = await readExportStatus(parts[2]!);
      return s ? json(res, 200, s) : json(res, 404, { error: 'Not exported yet' });
    }
    if (req.method === 'GET' && parts[0] === 'export' && ID.test(parts[1] ?? '')) {
      const file = exportFile(parts[1]!);
      const info = await stat(file).catch(() => null);
      if (!info) return json(res, 404, { error: 'Not exported yet' });
      // Range support, so the page can play the rendered reel in a <video> and seek in it.
      const range = parseRange(req.headers.range, info.size);
      if (range) {
        res.writeHead(206, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-range': `bytes ${range.start}-${range.end}/${info.size}`, 'content-length': range.end - range.start + 1 });
        return void createReadStream(file, range).pipe(res);
      }
      res.writeHead(200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': info.size, 'content-disposition': `attachment; filename="medroyale-reel-${parts[1]}.mp4"` });
      return void createReadStream(file).pipe(res);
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
    if (igPublisher) {
      console.log(`instagram auto-post: ${IG_AUTOPOST}${IG_AUTOPOST === 'dry-run' ? ' (only says what it would post; set IG_AUTOPOST=live in .env to post)' : ''}`);
      const pass = () => void igPublisher.tick().catch((e: unknown) => console.log(`instagram auto-post pass failed: ${e instanceof Error ? e.message.split(IG_ACCESS_TOKEN).join('[token]') : e}`));
      pass();
      setInterval(pass, 60_000).unref();
    }
    if (waker) {
      // Keeps QStash in step with the videos (re-scheduled, disarmed, posted). Reads local records only; it calls QStash
      // just when a booking has to change.
      console.log(`poster wake-ups: QStash → ${POSTER_REPO} ${POSTER_WORKFLOW}`);
      const sync = () => void waker.sync().catch((e: unknown) => console.log(`poster wake-up sync failed: ${e instanceof Error ? e.message : e}`));
      sync();
      setInterval(sync, 60_000).unref();
    }
    if (googleStore) {
      // Copy what is already saved, then retry anything that failed every minute.
      void store.syncAll();
      void rawUploader?.enqueueMissing().then(() => rawUploader.flush());
      // The cloud poster writes its results into Drive (_posted): copy them onto this Mac's records, so the Board shows "posted"
      // and this Mac never posts the same video again.
      let postedFolderId: string | null = null;
      const pullResults = async () => {
        if (!googleApi || !rootFolderId) return;
        postedFolderId ??= await googleApi.drive.ensureFolder(rootFolderId, '_posted');
        const changed = await pullPosted({ api: googleApi.drive, postedFolderId, store });
        if (changed.length > 0) console.log(`posting results copied from Drive: ${changed.join(', ')}`);
      };
      setInterval(() => {
        void store.flush();
        void rawUploader?.flush();
        void editedUploader?.flush(); // a send that failed is tried again
        void pullResults().catch(() => undefined);
      }, 60_000).unref();
    }
  }),
);
