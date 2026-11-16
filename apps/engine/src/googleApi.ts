import type { GoogleFetch } from './google';

/**
 * A thin client for the two Google APIs the engine needs: Sheets (the Videos tab) and Drive (JSON records, raw videos).
 * Plain REST over fetch, so no new dependency. The access token comes from google.ts and never appears in an error.
 */
const SHEETS = 'https://sheets.googleapis.com/v4/spreadsheets';
const DRIVE = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER = 'application/vnd.google-apps.folder';

/** Drive query strings quote with ' and escape \ and '. */
const q = (s: string) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

export type DriveFile = { id: string; name: string; modifiedTime?: string };

export type GoogleApiOptions = { token: () => Promise<string>; fetchFn?: GoogleFetch };

export function createGoogleApi(o: GoogleApiOptions) {
  const doFetch: GoogleFetch = o.fetchFn ?? ((url, init) => fetch(url, init));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function call(url: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}): Promise<any> {
    const res = await doFetch(url, { ...init, headers: { Authorization: `Bearer ${await o.token()}`, ...init.headers } });
    const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    if (!res.ok) throw new Error(`Google ${res.status}: ${json.error?.message ?? 'request failed'}`);
    return json;
  }

  const sheetUrl = (id: string, rest: string) => `${SHEETS}/${encodeURIComponent(id)}${rest}`;
  const range = (r: string) => encodeURIComponent(r).replace(/%21/g, '!');

  async function listFiles(query: string): Promise<DriveFile[]> {
    const u = new URL(`${DRIVE}/files`);
    u.search = new URLSearchParams({ q: query, fields: 'files(id,name,modifiedTime)', pageSize: '1000', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' }).toString();
    return ((await call(u.toString())).files ?? []) as DriveFile[];
  }

  return {
    sheets: {
      async meta(id: string): Promise<{ title: string; tabs: { sheetId: number; title: string }[] }> {
        const j = await call(sheetUrl(id, '?fields=properties.title,sheets.properties(sheetId,title)'));
        return { title: j.properties?.title ?? '', tabs: (j.sheets ?? []).map((s: { properties: { sheetId: number; title: string } }) => ({ sheetId: s.properties.sheetId, title: s.properties.title })) };
      },
      async addTab(id: string, title: string): Promise<void> {
        await call(sheetUrl(id, ':batchUpdate'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ requests: [{ addSheet: { properties: { title } } }] }) });
      },
      async getValues(id: string, r: string): Promise<string[][]> {
        return ((await call(sheetUrl(id, `/values/${range(r)}`))).values ?? []) as string[][];
      },
      /** RAW: text stays text, so a cell that starts with = is never run as a formula. */
      async setValues(id: string, r: string, values: (string | number)[][]): Promise<void> {
        await call(sheetUrl(id, `/values/${range(r)}?valueInputOption=RAW`), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ values }) });
      },
      async appendValues(id: string, r: string, values: (string | number)[][]): Promise<void> {
        await call(sheetUrl(id, `/values/${range(r)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ values }) });
      },
    },

    drive: {
      async find(parentId: string, name: string): Promise<DriveFile | null> {
        return (await listFiles(`'${q(parentId)}' in parents and name = '${q(name)}' and trashed = false`))[0] ?? null;
      },
      list(parentId: string): Promise<DriveFile[]> {
        return listFiles(`'${q(parentId)}' in parents and trashed = false`);
      },
      async createFolder(parentId: string, name: string): Promise<string> {
        const j = await call(`${DRIVE}/files?supportsAllDrives=true`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, mimeType: FOLDER, parents: [parentId] }) });
        return j.id as string;
      },
      async ensureFolder(parentId: string, name: string): Promise<string> {
        const found = (await listFiles(`'${q(parentId)}' in parents and name = '${q(name)}' and mimeType = '${FOLDER}' and trashed = false`))[0];
        return found ? found.id : this.createFolder(parentId, name);
      },
      /** Create the JSON file in `parentId`, or overwrite `fileId` when it already exists. */
      async putJson(parentId: string, name: string, data: unknown, fileId?: string): Promise<string> {
        const boundary = `mr${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
        const meta = fileId ? { name } : { name, parents: [parentId] };
        const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(data)}\r\n--${boundary}--`;
        const url = fileId ? `${UPLOAD}/files/${encodeURIComponent(fileId)}?uploadType=multipart&supportsAllDrives=true` : `${UPLOAD}/files?uploadType=multipart&supportsAllDrives=true`;
        const j = await call(url, { method: fileId ? 'PATCH' : 'POST', headers: { 'content-type': `multipart/related; boundary=${boundary}` }, body });
        return (j.id as string | undefined) ?? fileId ?? '';
      },
      getJson(fileId: string): Promise<unknown> {
        return call(`${DRIVE}/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`);
      },
    },
  };
}

export type GoogleApi = ReturnType<typeof createGoogleApi>;
