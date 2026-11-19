import { VideoSchema } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { MockDataSource } from './MockDataSource';
import { seedVideos } from './seed';

describe('seed', () => {
  it('every seed video passes the schema', () => {
    for (const v of seedVideos) expect(() => VideoSchema.parse(v)).not.toThrow();
  });
});

describe('MockDataSource', () => {
  it('approve advances and persists the status', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    const v = await ds.approve('DVbn_SPDFzx', 'aamir', 'hook_pending');
    expect(v.status).toBe('first_frame_pending');
    expect((await ds.getVideo('DVbn_SPDFzx'))?.status).toBe('first_frame_pending');
  });

  it('createVideo starts at hook_pending with 3 hook suggestions', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    const v = await ds.createVideo({ episode: 'Dr A vs Dr B', styleId: 'black', by: 'imelda' });
    expect(v.status).toBe('hook_pending');
    expect(await ds.getHookSuggestions(v.videoId)).toHaveLength(3);
  });

  it('instances do not share state', async () => {
    const a = new MockDataSource({ latencyMs: 0 });
    await a.approve('DVbn_SPDFzx', 'aamir', 'hook_pending');
    const b = new MockDataSource({ latencyMs: 0 });
    expect((await b.getVideo('DVbn_SPDFzx'))?.status).toBe('hook_pending');
  });
});

describe('MockDataSource guards', () => {
  it('a second approve with the old expected status is rejected and does not skip a step', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    await ds.approve('Ddlpm9RoYmX', 'aamir', 'edit_pending');
    await expect(ds.approve('Ddlpm9RoYmX', 'aamir', 'edit_pending')).rejects.toThrow(/stale/i);
    expect((await ds.getVideo('Ddlpm9RoYmX'))?.status).toBe('schedule_pending');
  });

  it('postedHooks covers posted videos and every reel on the account', async () => {
    const hooks = await new MockDataSource({ latencyMs: 0 }).postedHooks();
    expect(hooks).toContain('F2 vs Registrar. Nobody saw this coming.');
    expect(hooks).toContain('UCL £20');
    expect(hooks).toContain('Tied 3-3');
  });

  it('revise moves a video back to hook_pending', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    await ds.approve('DVbn_SPDFzx', 'aamir', 'hook_pending');
    expect((await ds.revise('DVbn_SPDFzx', 'hook')).status).toBe('hook_pending');
  });
});
