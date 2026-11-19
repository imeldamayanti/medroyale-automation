import { mkdtemp, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { downloadDriveFile, refreshTokenProvider } from './posterKit';

describe('refreshTokenProvider', () => {
  const make = (replies: Response[], now = { t: 1_000_000 }) => {
    const fetchFn = vi.fn(async () => replies.shift()!);
    const token = refreshTokenProvider({ clientId: 'cid', clientSecret: 'csecret', refreshToken: 'REFRESH-SECRET', fetchFn: fetchFn as unknown as typeof fetch, now: () => now.t });
    return { token, fetchFn, now };
  };
  const ok = (access: string, expires = 3600) => new Response(JSON.stringify({ access_token: access, expires_in: expires }), { status: 200 });

  it('trades the refresh token for an access token and reuses it until it is about to expire', async () => {
    const { token, fetchFn, now } = make([ok('A1'), ok('A2')]);
    expect(await token()).toBe('A1');
    expect(await token()).toBe('A1');
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const body = new URLSearchParams((fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(Object.fromEntries(body)).toEqual({ client_id: 'cid', client_secret: 'csecret', refresh_token: 'REFRESH-SECRET', grant_type: 'refresh_token' });
    now.t += 3600_000; // an hour later
    expect(await token()).toBe('A2');
  });

  it('says why Google refused, without the secrets', async () => {
    const { token } = make([new Response(JSON.stringify({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }), { status: 400 })]);
    const err = await token().catch((e: Error) => e);
    expect((err as Error).message).toMatch(/invalid_grant/);
    expect((err as Error).message).not.toMatch(/REFRESH-SECRET|csecret/);
  });
});

describe('downloadDriveFile', () => {
  const tmp = () => mkdtemp(path.join(os.tmpdir(), 'poster-'));

  it('streams the file to disk and says how big it is', async () => {
    const dest = path.join(await tmp(), 'reel.mp4');
    const fetchFn = vi.fn(async () => new Response(new Uint8Array([1, 2, 3, 4, 5]), { status: 200, headers: { 'content-length': '5' } }));
    const out = await downloadDriveFile({ token: async () => 'TOK', fileId: 'file/1', dest, fetchFn: fetchFn as unknown as typeof fetch });
    expect(out).toEqual({ path: dest, size: 5 });
    expect([...(await readFile(dest))]).toEqual([1, 2, 3, 4, 5]);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://www.googleapis.com/drive/v3/files/file%2F1?alt=media&supportsAllDrives=true');
    expect(init.headers).toEqual({ Authorization: 'Bearer TOK' });
  });

  it('fails clearly when Drive refuses, or the file is cut short', async () => {
    const dest = path.join(await tmp(), 'reel.mp4');
    const refuse = vi.fn(async () => new Response('{}', { status: 404 }));
    await expect(downloadDriveFile({ token: async () => 'TOK', fileId: 'x', dest, fetchFn: refuse as unknown as typeof fetch })).rejects.toThrow(/Drive answered 404/);
    const short = vi.fn(async () => new Response(new Uint8Array([1, 2]), { status: 200, headers: { 'content-length': '5' } }));
    await expect(downloadDriveFile({ token: async () => 'TOK', fileId: 'x', dest, fetchFn: short as unknown as typeof fetch })).rejects.toThrow(/cut short|2 of 5/);
  });
});
