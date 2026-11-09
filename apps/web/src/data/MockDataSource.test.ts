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
    const v = await ds.approve('DVbn_SPDFzx', 'aamir');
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
    await a.approve('DVbn_SPDFzx', 'aamir');
    const b = new MockDataSource({ latencyMs: 0 });
    expect((await b.getVideo('DVbn_SPDFzx'))?.status).toBe('hook_pending');
  });
});
