import { describe, expect, it, vi } from 'vitest';
import type { GoogleFetch } from './google';
import { createGoogleApi } from './googleApi';

type Call = { url: string; method: string; headers: Record<string, string>; body: string };
const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });

function api(replies: Record<string, unknown | { status: number; body: unknown }> = {}) {
  const calls: Call[] = [];
  const fetchFn: GoogleFetch = vi.fn(async (url, init) => {
    calls.push({ url, method: init?.method ?? 'GET', headers: init?.headers ?? {}, body: init?.body ?? '' });
    // A key may start with a method ("POST https://…") to tell a search from a creation on the same address.
    const key = Object.keys(replies).find((k) => `${init?.method ?? 'GET'} ${url}`.includes(k));
    const r = key ? replies[key] : {};
    return r && typeof r === 'object' && 'status' in (r as object) && 'body' in (r as object) ? reply((r as { status: number }).status, (r as { body: unknown }).body) : reply(200, r);
  });
  return { api: createGoogleApi({ token: async () => 'ya29.token', fetchFn }), calls };
}

const MIB = 262_144;

/** A scripted Drive resumable-upload server: it keeps what it has received and answers like Google does. */
function uploadServer(opts: { failChunk?: number; failForever?: boolean; noLocation?: boolean; initStatus?: number } = {}) {
  const got: { range: string; length: number }[] = [];
  const state = { received: 0, chunkCalls: 0, statusChecks: 0 };
  const total = { v: 0 };
  const fetchFn: GoogleFetch = vi.fn(async (url, init) => {
    const h = init?.headers ?? {};
    if (init?.method === 'POST' && url.includes('uploadType=resumable')) {
      total.v = Number(h['x-upload-content-length']);
      if (opts.initStatus) return { ok: false, status: opts.initStatus, json: async () => ({ error: { message: 'Insufficient permissions' } }), headers: { get: () => null } };
      return { ok: true, status: 200, json: async () => ({}), headers: { get: (k: string) => (k.toLowerCase() === 'location' && !opts.noLocation ? 'https://upload.example/session-1' : null) } };
    }
    const cr = h['content-range'] ?? '';
    if (cr.startsWith('bytes */')) {
      state.statusChecks++;
      return { ok: false, status: 308, json: async () => ({}), headers: { get: (k: string) => (k.toLowerCase() === 'range' && state.received > 0 ? `bytes=0-${state.received - 1}` : null) } };
    }
    state.chunkCalls++;
    if (opts.failForever || (opts.failChunk !== undefined && state.chunkCalls === opts.failChunk)) throw new TypeError('network down');
    const m = /bytes (\d+)-(\d+)\/(\d+)/.exec(cr)!;
    got.push({ range: cr, length: Number(h['content-length']) });
    state.received = Number(m[2]) + 1;
    const done = state.received >= total.v;
    return { ok: done, status: done ? 200 : 308, json: async () => ({ id: 'DRIVE-FILE-1' }), headers: { get: () => null } };
  });
  return { fetchFn, got, state };
}

const bytes = (n: number) => new Uint8Array(n).map((_, i) => i % 251);
const reader = (data: Uint8Array) => async (s: number, e: number) => data.slice(s, e);

describe('createGoogleApi resumable upload', () => {
  it('sends a big file in chunks with the right ranges and returns the Drive id', async () => {
    const data = bytes(MIB * 2 + 1000);
    const s = uploadServer();
    const g = createGoogleApi({ token: async () => 'ya29.token', fetchFn: s.fetchFn });
    const progress: number[] = [];
    const id = await g.drive.resumableUpload({ parentId: 'DRAFT', name: 'v-1 Match.mov', mimeType: 'video/quicktime', size: data.length, read: reader(data), chunkSize: MIB, onProgress: (n) => progress.push(n) });
    expect(id).toBe('DRIVE-FILE-1');
    expect(s.got.map((c) => c.range)).toEqual([`bytes 0-${MIB - 1}/${data.length}`, `bytes ${MIB}-${MIB * 2 - 1}/${data.length}`, `bytes ${MIB * 2}-${data.length - 1}/${data.length}`]);
    expect(s.got.map((c) => c.length)).toEqual([MIB, MIB, 1000]);
    expect(progress).toEqual([MIB, MIB * 2, data.length]);
  });

  it('opens the session with the file name, folder, type and size', async () => {
    const data = bytes(1000);
    const s = uploadServer();
    const g = createGoogleApi({ token: async () => 'ya29.token', fetchFn: s.fetchFn });
    await g.drive.resumableUpload({ parentId: 'DRAFT', name: 'v-1 Match.mov', mimeType: 'video/quicktime', size: 1000, read: reader(data) });
    const [url, init] = (s.fetchFn as unknown as { mock: { calls: [string, { headers: Record<string, string>; body: string }][] } }).mock.calls[0]!;
    expect(url).toContain('uploadType=resumable');
    expect(init.headers.Authorization).toBe('Bearer ya29.token');
    expect(init.headers['x-upload-content-type']).toBe('video/quicktime');
    expect(init.headers['x-upload-content-length']).toBe('1000');
    expect(JSON.parse(init.body)).toEqual({ name: 'v-1 Match.mov', parents: ['DRAFT'] });
  });

  it('asks Google how far it got after a dropped connection, and carries on from there', async () => {
    const data = bytes(MIB * 3);
    const s = uploadServer({ failChunk: 2 });
    const g = createGoogleApi({ token: async () => 't', fetchFn: s.fetchFn, sleep: async () => {} });
    expect(await g.drive.resumableUpload({ parentId: 'D', name: 'n', mimeType: 'video/mp4', size: data.length, read: reader(data), chunkSize: MIB })).toBe('DRIVE-FILE-1');
    expect(s.state.statusChecks).toBe(1);
    expect(s.got.map((c) => c.range.split('/')[0])).toEqual([`bytes 0-${MIB - 1}`, `bytes ${MIB}-${MIB * 2 - 1}`, `bytes ${MIB * 2}-${MIB * 3 - 1}`]);
  });

  it('gives up with a clear message when the connection keeps failing', async () => {
    const data = bytes(MIB);
    const s = uploadServer({ failForever: true });
    const g = createGoogleApi({ token: async () => 't', fetchFn: s.fetchFn, sleep: async () => {} });
    await expect(g.drive.resumableUpload({ parentId: 'D', name: 'n', mimeType: 'video/mp4', size: data.length, read: reader(data), chunkSize: MIB })).rejects.toThrow(/upload.*(failed|gave up)/i);
  });

  it('explains a refusal to open the session, and a missing session address', async () => {
    const data = bytes(10);
    const g1 = createGoogleApi({ token: async () => 't', fetchFn: uploadServer({ initStatus: 403 }).fetchFn });
    await expect(g1.drive.resumableUpload({ parentId: 'D', name: 'n', mimeType: 'video/mp4', size: 10, read: reader(data) })).rejects.toThrow('Google 403: Insufficient permissions');
    const g2 = createGoogleApi({ token: async () => 't', fetchFn: uploadServer({ noLocation: true }).fetchFn });
    await expect(g2.drive.resumableUpload({ parentId: 'D', name: 'n', mimeType: 'video/mp4', size: 10, read: reader(data) })).rejects.toThrow(/upload session/i);
  });
});

describe('createGoogleApi', () => {
  it('sends the access token with every request and never puts it in an error', async () => {
    const { api: g, calls } = api({ 'sheets.googleapis.com': { status: 403, body: { error: { message: 'The caller does not have permission' } } } });
    const err = await g.sheets.meta('SHEET').catch((e: Error) => e);
    expect(calls[0]!.headers.Authorization).toBe('Bearer ya29.token');
    expect((err as Error).message).toBe('Google 403: The caller does not have permission');
    expect((err as Error).message).not.toContain('ya29');
  });

  it('reads the tabs of a spreadsheet', async () => {
    const { api: g } = api({ 'sheets.googleapis.com/v4/spreadsheets/SHEET?': { properties: { title: 'MedRoyale Web Editor' }, sheets: [{ properties: { sheetId: 0, title: 'Sheet1' } }, { properties: { sheetId: 7, title: 'Videos' } }] } });
    expect(await g.sheets.meta('SHEET')).toEqual({ title: 'MedRoyale Web Editor', tabs: [{ sheetId: 0, title: 'Sheet1' }, { sheetId: 7, title: 'Videos' }] });
  });

  it('adds a tab', async () => {
    const { api: g, calls } = api();
    await g.sheets.addTab('SHEET', 'Videos');
    expect(calls[0]).toMatchObject({ method: 'POST', url: 'https://sheets.googleapis.com/v4/spreadsheets/SHEET:batchUpdate' });
    expect(JSON.parse(calls[0]!.body)).toEqual({ requests: [{ addSheet: { properties: { title: 'Videos' } } }] });
  });

  it('reads values (empty when the range has none), and writes them as plain text so nothing runs as a formula', async () => {
    const { api: g, calls } = api({ 'values/Videos!A:A': { range: 'Videos!A:A' }, 'values/Videos!A2': { updatedRows: 1 }, ':append': { updates: {} } });
    expect(await g.sheets.getValues('SHEET', 'Videos!A:A')).toEqual([]);
    expect(calls[0]!.url).toContain('values/Videos!A%3AA');
    await g.sheets.setValues('SHEET', 'Videos!A2', [['v-1', 5]]);
    expect(calls[1]).toMatchObject({ method: 'PUT' });
    expect(calls[1]!.url).toContain('valueInputOption=RAW');
    expect(JSON.parse(calls[1]!.body)).toEqual({ values: [['v-1', 5]] });
    await g.sheets.appendValues('SHEET', 'Videos!A:A', [['v-2']]);
    expect(calls[2]).toMatchObject({ method: 'POST' });
    expect(calls[2]!.url).toContain('insertDataOption=INSERT_ROWS');
  });

  it('finds a file by name in a folder, escaping quotes in the name, and returns null when there is none', async () => {
    const { api: g, calls } = api({ 'drive/v3/files?': { files: [] } });
    expect(await g.drive.find('FOLDER', "Dr O'Brien.json")).toBeNull();
    const q = new URL(calls[0]!.url).searchParams.get('q')!;
    expect(q).toBe("'FOLDER' in parents and name = 'Dr O\\'Brien.json' and trashed = false");
  });

  it('moves a file to the Drive trash (it can still be restored), never deleting it for good', async () => {
    const { api: g, calls } = api({ 'PATCH https://www.googleapis.com/drive/v3/files/RAW-1': { id: 'RAW-1', trashed: true } });
    await g.drive.trash('RAW-1');
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ method: 'PATCH' });
    expect(calls[0]!.url).toBe('https://www.googleapis.com/drive/v3/files/RAW-1?supportsAllDrives=true');
    expect(JSON.parse(calls[0]!.body)).toEqual({ trashed: true });
  });

  it('reuses a folder that exists and creates one that does not', async () => {
    const existing = api({ 'drive/v3/files?': { files: [{ id: 'F1', name: '_data' }] } });
    expect(await existing.api.drive.ensureFolder('ROOT', '_data')).toBe('F1');
    expect(existing.calls).toHaveLength(1);

    const made = api({ 'GET https://www.googleapis.com/drive/v3/files': { files: [] }, 'POST https://www.googleapis.com/drive/v3/files': { id: 'NEW' } });
    const g = made.api;
    const id = await g.drive.ensureFolder('ROOT', '_draft');
    expect(id).toBe('NEW');
    const create = made.calls.find((c) => c.method === 'POST')!;
    expect(JSON.parse(create.body)).toEqual({ name: '_draft', mimeType: 'application/vnd.google-apps.folder', parents: ['ROOT'] });
  });

  it('writes a JSON file: creates it the first time, updates it by id afterwards', async () => {
    const { api: g, calls } = api({ '/upload/drive/v3/files': { id: 'FILE1' } });
    expect(await g.drive.putJson('FOLDER', 'v-1.json', { a: 1 })).toBe('FILE1');
    expect(calls[0]).toMatchObject({ method: 'POST' });
    expect(calls[0]!.headers['content-type']).toMatch(/^multipart\/related; boundary=/);
    expect(calls[0]!.body).toContain('"name":"v-1.json"');
    expect(calls[0]!.body).toContain('"parents":["FOLDER"]');
    expect(calls[0]!.body).toContain('{"a":1}');
    await g.drive.putJson('FOLDER', 'v-1.json', { a: 2 }, 'FILE1');
    expect(calls[1]).toMatchObject({ method: 'PATCH' });
    expect(calls[1]!.url).toContain('/files/FILE1?');
    expect(calls[1]!.body).not.toContain('parents');
  });

  it('reads a JSON file back and lists a folder', async () => {
    const { api: g, calls } = api({ 'alt=media': { hello: 'world' }, 'drive/v3/files?': { files: [{ id: 'A', name: 'a.json', modifiedTime: '2026-11-16T05:00:00.000Z' }] } });
    expect(await g.drive.getJson('FILE1')).toEqual({ hello: 'world' });
    expect(calls[0]!.url).toContain('/files/FILE1?alt=media');
    expect(await g.drive.list('FOLDER')).toEqual([{ id: 'A', name: 'a.json', modifiedTime: '2026-11-16T05:00:00.000Z' }]);
  });
});
