import type { Video } from '@mr/contracts';
import { describe, expect, it, vi } from 'vitest';
import type { GoogleApi } from './googleApi';
import { createGoogleStore, createMirroredStore, folderIdFromUrl, sheetIdFromUrl, VIDEO_COLUMNS } from './googleStore';
import type { StoredVideo, VideoStore } from './store';

const video = (id: string, over: Partial<Video> = {}): Video => ({
  videoId: id, createdAt: '2026-11-16T03:00:00.000Z', createdBy: 'imelda', episode: 'Round of 16 · Dr A vs Dr B', styleId: 'blue', status: 'hook_pending',
  hookText: '', hookSource: 'manual', caption: '', postAtUk: '2026-11-17T18:00:00.000Z', trialStrategy: 'SS_PERFORMANCE', ...over,
});
const stored = (id: string, over: Partial<Video> = {}): StoredVideo => ({ video: video(id, over), hooks: [] });

/** An in-memory Google: one spreadsheet and a Drive with folders and JSON files. */
function fakeGoogle() {
  const state = { tabs: new Map<string, (string | number)[][]>([['Sheet1', []]]), files: new Map<string, { id: string; name: string; parent: string; data: unknown; modifiedTime: string }>(), folders: new Map<string, string>(), counter: 0, creates: 0, folderCreates: 0, tabCreates: 0 };
  const tabOf = (range: string) => range.split('!')[0]!;
  const api = {
    sheets: {
      meta: async () => ({ title: 'Sheet', tabs: [...state.tabs.keys()].map((title, i) => ({ sheetId: i, title })) }),
      addTab: async (_id: string, title: string) => { state.tabs.set(title, []); state.tabCreates++; },
      getValues: async (_id: string, range: string) => {
        const rows = state.tabs.get(tabOf(range)) ?? [];
        if (range.endsWith('!A:A')) return rows.map((r) => [String(r[0] ?? '')]);
        return rows.length ? [rows[0]!.map(String)] : [];
      },
      setValues: async (_id: string, range: string, values: (string | number)[][]) => {
        const rows = state.tabs.get(tabOf(range))!;
        const n = Number(/!A(\d+)/.exec(range)![1]);
        rows[n - 1] = values[0]!;
      },
      appendValues: async (_id: string, range: string, values: (string | number)[][]) => { state.tabs.get(tabOf(range))!.push(values[0]!); },
    },
    drive: {
      find: async (parent: string, name: string) => [...state.files.values()].find((f) => f.parent === parent && f.name === name) ?? null,
      list: async (parent: string) => [...state.files.values()].filter((f) => f.parent === parent),
      createFolder: async (parent: string, name: string) => { const id = `folder-${++state.counter}`; state.folders.set(`${parent}/${name}`, id); state.folderCreates++; return id; },
      ensureFolder: async (parent: string, name: string) => state.folders.get(`${parent}/${name}`) ?? api.drive.createFolder(parent, name),
      putJson: async (parent: string, name: string, data: unknown, fileId?: string) => {
        const id = fileId ?? `file-${++state.counter}`;
        if (!fileId) state.creates++;
        state.files.set(id, { id, name, parent, data, modifiedTime: '2026-11-16T05:00:00.000Z' });
        return id;
      },
      getJson: async (id: string) => state.files.get(id)!.data,
    },
  };
  return { api: api as unknown as GoogleApi, state };
}

const make = () => { const g = fakeGoogle(); return { ...g, store: createGoogleStore({ api: g.api, sheetId: 'SHEET', rootFolderId: 'ROOT' }) }; };

describe('ids from the links the user pastes', () => {
  it('reads the spreadsheet id from the address bar link', () => {
    expect(sheetIdFromUrl('https://docs.google.com/spreadsheets/d/1AbC_-xyz123/edit?gid=0#gid=0')).toBe('1AbC_-xyz123');
    expect(sheetIdFromUrl('https://docs.google.com/spreadsheets/d/1AbC_-xyz123/')).toBe('1AbC_-xyz123');
    expect(sheetIdFromUrl('https://example.com/nothing')).toBeNull();
    expect(sheetIdFromUrl('')).toBeNull();
  });
  it('reads the folder id, with or without the account number or share suffix', () => {
    expect(folderIdFromUrl('https://drive.google.com/drive/folders/1FoLdEr_id-9?usp=sharing')).toBe('1FoLdEr_id-9');
    expect(folderIdFromUrl('https://drive.google.com/drive/u/1/folders/1FoLdEr_id-9')).toBe('1FoLdEr_id-9');
    expect(folderIdFromUrl('https://drive.google.com/file/d/abc/view')).toBeNull();
  });
});

describe('createGoogleStore setup', () => {
  it('adds the Videos tab with its header row and the _data, _draft and edited-video folders, once', async () => {
    const { store, state } = make();
    const a = await store.ensureSetup();
    await store.ensureSetup();
    expect(state.tabs.get('Videos')![0]).toEqual([...VIDEO_COLUMNS]);
    expect(state.tabCreates).toBe(1);
    expect(state.folderCreates).toBe(3);
    expect(new Set([a.dataFolderId, a.draftFolderId, a.editedFolderId]).size).toBe(3);
    expect(await store.editedFolderId()).toBe(a.editedFolderId);
  });

  it('leaves an existing header alone', async () => {
    const { store, state } = make();
    state.tabs.set('Videos', [['my own header']]);
    await store.ensureSetup();
    expect(state.tabs.get('Videos')![0]).toEqual(['my own header']);
  });
});

describe('createGoogleStore put', () => {
  it('saves the whole record as JSON in _data and a readable row in Videos', async () => {
    const { store, state } = make();
    const s = stored('v-1', { hookText: 'F2 vs Registrar. No mercy.', status: 'scheduled', durationS: 54.9 });
    const { recordDriveId } = await store.put(s);
    const file = state.files.get(recordDriveId)!;
    expect(file.name).toBe('v-1.json');
    expect(file.data).toEqual(s);
    const rows = state.tabs.get('Videos')!;
    expect(rows).toHaveLength(2); // header + the video
    const row = Object.fromEntries(VIDEO_COLUMNS.map((c, i) => [c, rows[1]![i]]));
    expect(row).toMatchObject({ video_id: 'v-1', created_by: 'imelda', episode: 'Round of 16 · Dr A vs Dr B', style_id: 'blue', status: 'scheduled', hook_text: 'F2 vs Registrar. No mercy.', duration_s: 54.9, record_drive_id: recordDriveId, post_at_uk: '2026-11-17T18:00:00.000Z' });
    expect(String(row.updated_at)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('updates the same file and the same row when a video changes, never adding a second row', async () => {
    const { store, state } = make();
    await store.put(stored('v-1'));
    await store.put(stored('v-1', { status: 'first_frame_pending', hookText: 'A new hook.' }));
    expect(state.creates).toBe(1);
    const rows = state.tabs.get('Videos')!;
    expect(rows).toHaveLength(2);
    expect(rows[1]![VIDEO_COLUMNS.indexOf('status')]).toBe('first_frame_pending');
  });

  it('gives each video its own row and file', async () => {
    const { store, state } = make();
    await store.put(stored('v-1'));
    await store.put(stored('v-2'));
    expect(state.tabs.get('Videos')!.map((r) => r[0])).toEqual(['video_id', 'v-1', 'v-2']);
    expect(state.creates).toBe(2);
  });

  it('writes two saves of the same new video at once as one row', async () => {
    const { store, state } = make();
    await Promise.all([store.put(stored('v-1')), store.put(stored('v-1', { status: 'scheduled' }))]);
    expect(state.tabs.get('Videos')!.filter((r) => r[0] === 'v-1')).toHaveLength(1);
    expect(state.creates).toBe(1);
  });

  it('keeps the raw video folder address (rawDriveId) in the row', async () => {
    const { store, state } = make();
    await store.put(stored('v-1', { rawDriveId: 'DRIVE-RAW-1' }));
    expect(state.tabs.get('Videos')![1]![VIDEO_COLUMNS.indexOf('raw_drive_id')]).toBe('DRIVE-RAW-1');
  });
});

describe('createGoogleStore list', () => {
  it('reads every record back from Drive, so another computer can see them', async () => {
    const { store } = make();
    await store.put(stored('v-1'));
    await store.put(stored('v-2'));
    expect((await store.list()).map((s) => s.video.videoId).sort()).toEqual(['v-1', 'v-2']);
  });

  it('skips a file that is not a video record', async () => {
    const { store, state } = make();
    await store.put(stored('v-1'));
    const { dataFolderId } = await store.ensureSetup();
    state.files.set('junk', { id: 'junk', name: 'notes.json', parent: dataFolderId, data: { hello: 'world' }, modifiedTime: '2026-11-16T05:00:00.000Z' });
    expect((await store.list()).map((s) => s.video.videoId)).toEqual(['v-1']);
  });
});

describe('createMirroredStore', () => {
  const memoryStore = (): VideoStore & { items: Map<string, StoredVideo> } => {
    const items = new Map<string, StoredVideo>();
    return { items, list: async () => [...items.values()], get: async (id) => items.get(id) ?? null, put: async (s) => { items.set(s.video.videoId, s); return s; } };
  };

  it('saves locally and answers at once, then copies to Google in the background', async () => {
    const local = memoryStore();
    const gate = { release: () => {} };
    const mirror = { put: vi.fn(() => new Promise<{ recordDriveId: string }>((r) => { gate.release = () => r({ recordDriveId: 'f1' }); })) };
    const m = createMirroredStore(local, mirror);
    await m.put(stored('v-1'));
    expect(local.items.has('v-1')).toBe(true); // answered without waiting for Google
    expect(m.syncStatus().pending).toBe(1);
    gate.release();
    await m.flush();
    expect(m.syncStatus()).toMatchObject({ pending: 0, lastError: null });
    expect(m.syncStatus().lastSyncedAt).toMatch(/^\d{4}/);
  });

  it('keeps the local save when Google fails, remembers why, and retries on the next flush', async () => {
    const local = memoryStore();
    const mirror = { put: vi.fn().mockRejectedValueOnce(new Error('Google 503: backend error')).mockResolvedValue({ recordDriveId: 'f1' }) };
    const m = createMirroredStore(local, mirror);
    await m.put(stored('v-1'));
    await m.flush();
    expect(local.items.has('v-1')).toBe(true);
    expect(m.syncStatus()).toMatchObject({ pending: 1, lastError: 'Google 503: backend error' });
    await m.flush();
    expect(m.syncStatus()).toMatchObject({ pending: 0, lastError: null });
    expect(mirror.put).toHaveBeenCalledTimes(2);
  });

  it('copies only the newest version when a video changes several times before Google answers', async () => {
    const local = memoryStore();
    const seen: string[] = [];
    const mirror = { put: vi.fn(async (s: StoredVideo) => { seen.push(s.video.status); return { recordDriveId: 'f1' }; }) };
    const m = createMirroredStore(local, mirror);
    await m.put(stored('v-1', { status: 'hook_pending' }));
    await m.put(stored('v-1', { status: 'scheduled' }));
    await m.flush();
    expect(seen.at(-1)).toBe('scheduled');
  });

  it('works with no Google at all: just the local store', async () => {
    const local = memoryStore();
    const m = createMirroredStore(local, null);
    await m.put(stored('v-1'));
    await m.flush();
    expect(local.items.size).toBe(1);
    expect(m.syncStatus()).toMatchObject({ pending: 0, enabled: false });
  });

  it('can copy every local video to Google (the first time it is connected)', async () => {
    const local = memoryStore();
    await local.put(stored('v-1'));
    await local.put(stored('v-2'));
    const mirror = { put: vi.fn(async () => ({ recordDriveId: 'f' })) };
    const m = createMirroredStore(local, mirror);
    await m.syncAll();
    expect(mirror.put).toHaveBeenCalledTimes(2);
  });
});
