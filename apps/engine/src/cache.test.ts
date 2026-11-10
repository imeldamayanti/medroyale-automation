import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fileKey, hashText, readCache, writeCache } from './cache';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), 'mr-cache-'));
});
afterEach(() => rm(root, { recursive: true, force: true }));

describe('fileKey', () => {
  it('is the same for the same video bytes (even under another name) and differs when the video differs', async () => {
    await writeFile(path.join(root, 'a.mp4'), 'same bytes');
    await writeFile(path.join(root, 'copy-of-a.mov'), 'same bytes');
    await writeFile(path.join(root, 'b.mp4'), 'other bytes');
    const [a, copy, b] = await Promise.all(['a.mp4', 'copy-of-a.mov', 'b.mp4'].map((f) => fileKey(path.join(root, f))));
    expect(a).toBe(copy);
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe('cache', () => {
  it('returns what was saved, so a video that was already transcribed is not transcribed again', async () => {
    const segments = [{ start: 20, end: 25, text: 'What is the typical management of pleurisy?' }];
    await writeCache(root, 'abc123', 'transcript', segments);
    expect(await readCache(root, 'abc123', 'transcript')).toEqual(segments);
  });

  it('returns null for a video it has never seen', async () => {
    expect(await readCache(root, 'nope', 'transcript')).toBeNull();
  });

  it('treats a damaged cache file as a miss instead of crashing the analysis', async () => {
    await mkdir(path.join(root, 'bad'), { recursive: true });
    await writeFile(path.join(root, 'bad', 'transcript.json'), '{not json');
    expect(await readCache(root, 'bad', 'transcript')).toBeNull();
  });
});

describe('hashText', () => {
  it('gives the same short id for the same prompt and a different one when anything in it changes', () => {
    expect(hashText('abc')).toBe(hashText('abc'));
    expect(hashText('abc')).not.toBe(hashText('abd'));
    expect(hashText('abc')).toMatch(/^[0-9a-f]{16}$/);
  });
});
