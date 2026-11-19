import { describe, expect, it } from 'vitest';
import { createJobQueue, exportTrial, HYPERFRAMES, snapshotArgs, STILL_SECONDS, stillEdl, trialEdl } from './export';

describe('trialEdl', () => {
  it('keeps the whole reel and only adds the new hook', () => {
    const edl = trialEdl(134.0004, 'F2 vs Registrar. Guess who revised longer.', 1);
    expect(edl.trimIn).toBe(0);
    expect(edl.trimOut).toBe(134);
    expect(edl.cuts).toEqual([]);
    expect(edl.hook.text).toBe('F2 vs Registrar. Guess who revised longer.');
    expect(edl.players).toEqual({ left: '', right: '' });
    expect([edl.questions, edl.captions, edl.scoreEvents, edl.sfx]).toEqual([[], [], [], []]);
  });

  it('puts the hook box over the title baked into the reel, and lets the editor move it', () => {
    expect(trialEdl(10, 'x', 1).hook).toMatchObject({ top: 11, height: 15, size: 7 });
    expect(trialEdl(10, 'x', 1, { top: 8, height: 22, size: 9 }).hook).toMatchObject({ top: 8, height: 22, size: 9 });
  });

  it('gives each slot of the week its own hook colour and wraps after four', () => {
    expect([1, 2, 3, 4, 5].map((r) => trialEdl(10, 'x', r).hook.colorIndex)).toEqual([0, 1, 2, 3, 0]);
  });
});

describe('first frame still', () => {
  it('only cuts the first seconds of the edit, so the still is quick, and keeps everything else', () => {
    const edl = trialEdl(134, 'F2 vs Registrar.', 1);
    const short = stillEdl({ ...edl, trimIn: 2 });
    expect(short.trimIn).toBe(2);
    expect(short.trimOut).toBe(2 + STILL_SECONDS);
    expect(short.hook).toEqual(edl.hook);
    expect(stillEdl(trialEdl(1.5, 'x', 1)).trimOut).toBe(1.5); // a clip shorter than that stays as it is
  });

  it('snapshots the composition at exactly 0.5 s, with no extra end frame', () => {
    expect(snapshotArgs('/p', '/out')).toEqual(['--yes', HYPERFRAMES, 'snapshot', '/p', '--at', '0.5', '--no-end', '--keep', '-o', '/out']);
  });
});

describe('createJobQueue', () => {
  it('shares one run between identical requests that arrive while it is running', async () => {
    const q = createJobQueue<string>();
    let runs = 0;
    const job = () => new Promise<string>((r) => { runs++; setTimeout(() => r('png'), 5); });
    const [a, b] = await Promise.all([q.run('v1', 'same', job), q.run('v1', 'same', job)]);
    expect([a, b, runs]).toEqual(['png', 'png', 1]);
  });

  it('runs a different request for the same video after the current one, never at the same time', async () => {
    const q = createJobQueue<string>();
    const order: string[] = [];
    const job = (name: string) => async () => { order.push(`start ${name}`); await new Promise((r) => setTimeout(r, 5)); order.push(`end ${name}`); return name; };
    const out = await Promise.all([q.run('v1', 'blue', job('blue')), q.run('v1', 'black', job('black'))]);
    expect(out).toEqual(['blue', 'black']);
    expect(order).toEqual(['start blue', 'end blue', 'start black', 'end black']);
  });

  it('runs again after a failure', async () => {
    const q = createJobQueue<string>();
    await expect(q.run('v1', 'k', async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    expect(await q.run('v1', 'k', async () => 'ok')).toBe('ok');
  });
});

describe('exportTrial', () => {
  it('refuses a reel code that could leave the work folder', async () => {
    await expect(exportTrial('t-abc123-1', { workDir: '/tmp', reelCode: '../etc/passwd', hookText: 'x', rank: 1, styleId: 'blue' })).rejects.toThrow('Not a reel code');
  });

  it('tries Instagram when the reel id is known and the video is not on this Mac', async () => {
    await expect(exportTrial('t-abc123-1', { workDir: '/nonexistent-work-dir', reelCode: 'DVO8MlBjLCZ', hookText: 'x', rank: 1, styleId: 'blue', reelId: '17900000000000009', cacheDir: '/nonexistent-cache', igToken: '' })).rejects.toThrow(/IG_ACCESS_TOKEN/);
  });

  it('says which file is missing when the source video is not on this Mac', async () => {
    await expect(exportTrial('t-abc123-1', { workDir: '/nonexistent-work-dir', reelCode: 'DVO8MlBjLCZ', hookText: 'x', rank: 1, styleId: 'blue' })).rejects.toThrow('automation/work/DVO8MlBjLCZ/source.mp4');
  });
});
