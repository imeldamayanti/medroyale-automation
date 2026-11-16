import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { getThumb } from './thumbs';

const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);

function setup() {
  const root = mkdtempSync(path.join(os.tmpdir(), 'thumbs-'));
  const cacheDir = path.join(root, 'cache');
  const workDir = path.join(root, 'work');
  mkdirSync(workDir);
  return { cacheDir, workDir };
}

const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body, arrayBuffer: async () => new Uint8Array(JPG).buffer });

describe('getThumb', () => {
  it('serves a cached picture without any network call', async () => {
    const { cacheDir, workDir } = setup();
    mkdirSync(cacheDir);
    writeFileSync(path.join(cacheDir, '17900000000000001.jpg'), JPG);
    const fetchFn = vi.fn(async () => { throw new Error('no network expected'); });
    const out = await getThumb('17900000000000001', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: 'tok', fetchFn });
    expect(out).toEqual(JPG);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('asks Instagram for the thumbnail, downloads it and caches it', async () => {
    const { cacheDir, workDir } = setup();
    const fetchFn = vi.fn(async (url: string) => (url.includes('graph.instagram.com') ? reply(200, { thumbnail_url: 'https://cdn.example/t.jpg', media_type: 'VIDEO' }) : reply(200, {})));
    const out = await getThumb('17900000000000002', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: 'secret-token', fetchFn });
    expect(out).toEqual(JPG);
    const first = fetchFn.mock.calls[0]![0] as string;
    expect(first).toContain('graph.instagram.com/17900000000000002');
    expect(first).toContain('fields=thumbnail_url');
    expect(first).toContain('access_token=secret-token');
    expect(existsSync(path.join(cacheDir, '17900000000000002.jpg'))).toBe(true);
    await getThumb('17900000000000002', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: 'secret-token', fetchFn });
    expect(fetchFn).toHaveBeenCalledTimes(2); // the second read came from the cache
  });

  it('uses the picture itself when the media is an image with no thumbnail', async () => {
    const { cacheDir, workDir } = setup();
    const fetchFn = vi.fn(async (url: string) => (url.includes('graph.instagram.com') ? reply(200, { media_url: 'https://cdn.example/i.jpg', media_type: 'IMAGE' }) : reply(200, {})));
    expect(await getThumb('17900000000000003', '', { cacheDir, workDir, igToken: 't', fetchFn })).toEqual(JPG);
    expect(fetchFn.mock.calls[1]![0]).toBe('https://cdn.example/i.jpg');
  });

  it('falls back to a frame of the local source video when Instagram refuses', async () => {
    const { cacheDir, workDir } = setup();
    mkdirSync(path.join(workDir, 'ABCDEFGHIJK'));
    writeFileSync(path.join(workDir, 'ABCDEFGHIJK', 'source.mp4'), 'video');
    const fetchFn = vi.fn(async () => reply(403, { error: { message: 'expired token' } }));
    const ffmpeg = vi.fn(async (args: string[]) => writeFileSync(args[args.length - 1]!, JPG));
    const out = await getThumb('17900000000000004', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: 't', fetchFn, ffmpeg });
    expect(out).toEqual(JPG);
    const args = ffmpeg.mock.calls[0]![0];
    expect(args).toContain(path.join(workDir, 'ABCDEFGHIJK', 'source.mp4'));
    expect(args).toContain('-frames:v');
    expect(readFileSync(path.join(cacheDir, '17900000000000004.jpg'))).toEqual(JPG);
  });

  it('works with no Instagram token at all when the source video is on this Mac', async () => {
    const { cacheDir, workDir } = setup();
    mkdirSync(path.join(workDir, 'ABCDEFGHIJK'));
    writeFileSync(path.join(workDir, 'ABCDEFGHIJK', 'source.mp4'), 'video');
    const fetchFn = vi.fn();
    const ffmpeg = async (args: string[]) => writeFileSync(args[args.length - 1]!, JPG);
    expect(await getThumb('17900000000000005', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: '', fetchFn, ffmpeg })).toEqual(JPG);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('returns null when there is no token and no local video', async () => {
    const { cacheDir, workDir } = setup();
    expect(await getThumb('17900000000000006', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: '', ffmpeg: vi.fn() })).toBeNull();
  });

  it('refuses ids and codes that are not plain, so nothing outside the folders can be read', async () => {
    const { cacheDir, workDir } = setup();
    const fetchFn = vi.fn();
    const ffmpeg = vi.fn();
    expect(await getThumb('../../etc/passwd', 'ABCDEFGHIJK', { cacheDir, workDir, igToken: 't', fetchFn, ffmpeg })).toBeNull();
    expect(await getThumb('17900000000000007', '../../x', { cacheDir, workDir, igToken: '', fetchFn, ffmpeg })).toBeNull();
    expect(fetchFn).not.toHaveBeenCalled();
    expect(ffmpeg).not.toHaveBeenCalled();
  });
});
