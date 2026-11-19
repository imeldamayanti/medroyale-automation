import type { Video } from '@mr/contracts';
import type { GoogleApi } from './googleApi';
import { StoredVideoSchema, type StoredVideo, type VideoStore } from './store';

/**
 * The videos on Google: one row per video in the Sheet's `Videos` tab (for people to read and filter) and the whole
 * record as `<videoId>.json` in the Drive folder `_data` (the source of truth, so the Sheet's 50,000-character cell
 * limit never matters). `_draft` is where raw uploads go. Local files stay the working copy; this is the shared copy.
 */
export const VIDEO_COLUMNS = [
  'video_id', 'created_at', 'created_by', 'episode', 'style_id', 'status', 'hook_text', 'hook_source', 'caption', 'post_at_uk',
  'trial_strategy', 'duration_s', 'edit_approved_by', 'schedule_approved_by', 'raw_drive_id', 'first_frame_drive_id', 'final_drive_id',
  'record_drive_id', 'updated_at',
] as const;

const TAB = 'Videos';

/** The id inside a link copied from the browser's address bar, or null when the link is not that kind. */
export const sheetIdFromUrl = (url: string): string | null => /\/spreadsheets\/d\/([\w-]+)/.exec(url)?.[1] ?? null;
export const folderIdFromUrl = (url: string): string | null => /\/folders\/([\w-]+)/.exec(url)?.[1] ?? null;

export function videoRow(v: Video, recordDriveId: string, updatedAt: string): (string | number)[] {
  const cell = (x: string | number | undefined): string | number => x ?? '';
  const by: Record<(typeof VIDEO_COLUMNS)[number], string | number> = {
    video_id: v.videoId, created_at: v.createdAt, created_by: v.createdBy, episode: v.episode, style_id: v.styleId, status: v.status,
    hook_text: v.hookText, hook_source: v.hookSource, caption: v.caption, post_at_uk: v.postAtUk, trial_strategy: v.trialStrategy,
    duration_s: cell(v.durationS), edit_approved_by: cell(v.editApprovedBy), schedule_approved_by: cell(v.scheduleApprovedBy),
    raw_drive_id: cell(v.rawDriveId), first_frame_drive_id: cell(v.firstFrameDriveId), final_drive_id: cell(v.finalDriveId),
    record_drive_id: recordDriveId, updated_at: updatedAt,
  };
  return VIDEO_COLUMNS.map((c) => by[c]);
}

export type GoogleStoreOptions = { api: GoogleApi; sheetId: string; rootFolderId: string; now?: () => Date };

export function createGoogleStore(o: GoogleStoreOptions) {
  const now = o.now ?? (() => new Date());
  let setup: Promise<{ dataFolderId: string; draftFolderId: string; editedFolderId: string }> | undefined;
  const fileIds = new Map<string, string>();
  // One write at a time: two saves of the same new video must not both append a row.
  let chain: Promise<unknown> = Promise.resolve();
  const serial = <T,>(fn: () => Promise<T>): Promise<T> => {
    const next = chain.then(fn, fn);
    chain = next.catch(() => undefined);
    return next;
  };

  async function doSetup() {
    const meta = await o.api.sheets.meta(o.sheetId);
    if (!meta.tabs.some((t) => t.title === TAB)) await o.api.sheets.addTab(o.sheetId, TAB);
    const header = await o.api.sheets.getValues(o.sheetId, `${TAB}!A1:${String.fromCharCode(64 + VIDEO_COLUMNS.length)}1`);
    if (header.length === 0) await o.api.sheets.setValues(o.sheetId, `${TAB}!A1`, [[...VIDEO_COLUMNS]]);
    const dataFolderId = await o.api.drive.ensureFolder(o.rootFolderId, '_data');
    const draftFolderId = await o.api.drive.ensureFolder(o.rootFolderId, '_draft');
    // Where the exported, finished reels go, for the team to open.
    const editedFolderId = await o.api.drive.ensureFolder(o.rootFolderId, 'edited-video');
    return { dataFolderId, draftFolderId, editedFolderId };
  }

  const ensureSetup = () => {
    setup ??= doSetup().catch((e) => {
      setup = undefined; // try again next time
      throw e;
    });
    return setup;
  };

  return {
    ensureSetup,

    async put(stored: StoredVideo): Promise<{ recordDriveId: string }> {
      return serial(async () => {
        const { dataFolderId } = await ensureSetup();
        const name = `${stored.video.videoId}.json`;
        let fileId = fileIds.get(stored.video.videoId) ?? (await o.api.drive.find(dataFolderId, name))?.id;
        fileId = await o.api.drive.putJson(dataFolderId, name, stored, fileId);
        fileIds.set(stored.video.videoId, fileId);

        const row = videoRow(stored.video, fileId, now().toISOString());
        const ids = await o.api.sheets.getValues(o.sheetId, `${TAB}!A:A`);
        const at = ids.findIndex((r) => r[0] === stored.video.videoId);
        if (at >= 1) await o.api.sheets.setValues(o.sheetId, `${TAB}!A${at + 1}`, [row]);
        else await o.api.sheets.appendValues(o.sheetId, `${TAB}!A:A`, [row]);
        return { recordDriveId: fileId };
      });
    },

    /** Every record kept on Drive: how another computer sees the videos. */
    async list(): Promise<StoredVideo[]> {
      const { dataFolderId } = await ensureSetup();
      const out: StoredVideo[] = [];
      for (const f of await o.api.drive.list(dataFolderId)) {
        if (!f.name.endsWith('.json')) continue;
        const parsed = StoredVideoSchema.safeParse(await o.api.drive.getJson(f.id).catch(() => null));
        if (parsed.success) out.push(parsed.data);
      }
      return out;
    },

    draftFolderId: async () => (await ensureSetup()).draftFolderId,
    editedFolderId: async () => (await ensureSetup()).editedFolderId,
  };
}

export type GoogleStore = ReturnType<typeof createGoogleStore>;
export type Mirror = { put(stored: StoredVideo): Promise<{ recordDriveId: string }> };
export type SyncStatus = { enabled: boolean; pending: number; lastError: string | null; lastSyncedAt: string | null };

/**
 * The local store answers every save at once; the Google copy follows in the background. A failed copy is kept and
 * retried on the next flush, so being offline (or Google being slow) never blocks or loses an edit.
 */
export function createMirroredStore(local: VideoStore, mirror: Mirror | null, now: () => Date = () => new Date()): VideoStore & {
  flush(): Promise<void>;
  syncAll(): Promise<void>;
  syncStatus(): SyncStatus;
} {
  const dirty = new Map<string, StoredVideo>();
  const state: { lastError: string | null; lastSyncedAt: string | null; running: Promise<void> | null } = { lastError: null, lastSyncedAt: null, running: null };

  const drain = async () => {
    for (const [id, stored] of [...dirty]) {
      try {
        await mirror!.put(stored);
        if (dirty.get(id) === stored) dirty.delete(id); // a newer save may have arrived meanwhile: keep that one
        state.lastError = null;
        state.lastSyncedAt = now().toISOString();
      } catch (e) {
        state.lastError = e instanceof Error ? e.message : String(e);
        return; // stop at the first failure; flush() retries
      }
    }
  };

  const flush = (): Promise<void> => {
    if (!mirror) return Promise.resolve();
    state.running ??= drain().finally(() => {
      state.running = null;
    });
    return state.running;
  };

  return {
    list: () => local.list(),
    get: (id) => local.get(id),
    async put(stored) {
      const saved = await local.put(stored);
      if (mirror) {
        dirty.set(saved.video.videoId, saved);
        void flush();
      }
      return saved;
    },
    flush,
    async syncAll() {
      for (const s of await local.list()) dirty.set(s.video.videoId, s);
      await flush();
    },
    syncStatus: () => ({ enabled: mirror !== null, pending: dirty.size, lastError: state.lastError, lastSyncedAt: state.lastSyncedAt }),
  };
}
