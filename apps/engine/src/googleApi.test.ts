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
