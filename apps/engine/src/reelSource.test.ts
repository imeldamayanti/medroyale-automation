import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { findReelSource } from './reelSource';

const MP4 = Buffer.from('fake-mp4-bytes');

function setup() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'reelsrc-'));
  const workDir = path.join(root, 'work');
  const cacheDir = path.join(root, 'sources');
  mkdirSync(workDir);
  return { workDir, cacheDir };
}

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body, arrayBuffer: async () => new Uint8Array(MP4).buffer });

describe('findReelSource', () => {
  it('uses automation/work/<code>/source.mp4 when it is on this Mac, with no network call', async () => {
    const { workDir, cacheDir } = setup();
    mkdirSync(path.join(workDir, 'ABCDEFGHIJK'));
    writeFileSync(path.join(workDir, 'ABCDEFGHIJK', 'source.mp4'), MP4);
    const fetchFn = vi.fn(async () => { throw new Error('no network expected'); });
    const out = await findReelSource('ABCDEFGHIJK', '17900000000000001', { workDir, cacheDir, igToken: 'tok', fetchFn });
    expect(out).toBe(path.join(workDir, 'ABCDEFGHIJK', 'source.mp4'));
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('uses a copy downloaded earlier', async () => {
    const { workDir, cacheDir } = setup();
    mkdirSync(path.join(cacheDir, 'ABCDEFGHIJK'), { recursive: true });
    writeFileSync(path.join(cacheDir, 'ABCDEFGHIJK', 'source.mp4'), MP4);
    const fetchFn = vi.fn(async () => { throw new Error('no network expected'); });
    const out = await findReelSource('ABCDEFGHIJK', '17900000000000001', { workDir, cacheDir, igToken: 'tok', fetchFn });
    expect(out).toBe(path.join(cacheDir, 'ABCDEFGHIJK', 'source.mp4'));
  });

  it('downloads the reel from Instagram into the cache, never into automation/work', async () => {
    const { workDir, cacheDir } = setup();
    const fetchFn = vi.fn(async (url: string) => (url.includes('graph.instagram.com') ? reply(200, { media_url: 'https://cdn.example/v.mp4', media_type: 'VIDEO' }) : reply(200, {})));
    const out = await findReelSource('ABCDEFGHIJK', '17900000000000002', { workDir, cacheDir, igToken: 'secret-token', fetchFn });
    expect(out).toBe(path.join(cacheDir, 'ABCDEFGHIJK', 'source.mp4'));
    expect(readFileSync(out)).toEqual(MP4);
    expect(existsSync(path.join(workDir, 'ABCDEFGHIJK'))).toBe(false);
    const first = fetchFn.mock.calls[0]![0] as string;
    expect(first).toContain('graph.instagram.com/17900000000000002');
    expect(first).toContain('fields=media_url');
    expect(fetchFn.mock.calls[1]![0]).toBe('https://cdn.example/v.mp4');
  });

  it('explains what is missing when there is no token, without a network call', async () => {
    const { workDir, cacheDir } = setup();
    const fetchFn = vi.fn();
    await expect(findReelSource('ABCDEFGHIJK', '17900000000000003', { workDir, cacheDir, igToken: '', fetchFn })).rejects.toThrow(/not on this Mac.*IG_ACCESS_TOKEN/);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('never puts the token in the error when Instagram refuses', async () => {
    const { workDir, cacheDir } = setup();
    const fetchFn = vi.fn(async () => reply(400, { error: { message: 'bad token secret-token' } }));
    const err = await findReelSource('ABCDEFGHIJK', '17900000000000004', { workDir, cacheDir, igToken: 'secret-token', fetchFn }).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toMatch(/Instagram/);
    expect((err as Error).message).not.toContain('secret-token');
    expect(existsSync(path.join(cacheDir, 'ABCDEFGHIJK', 'source.mp4'))).toBe(false);
  });

  it('rejects a code or id that could leave the folder', async () => {
    const { workDir, cacheDir } = setup();
    await expect(findReelSource('../etc', '17900000000000005', { workDir, cacheDir, igToken: 'tok' })).rejects.toThrow(/reel code/);
    await expect(findReelSource('ABCDEFGHIJK', '../x', { workDir, cacheDir, igToken: 'tok' })).rejects.toThrow(/media id/);
  });
});
