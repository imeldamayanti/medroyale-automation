import { fixtureAnalysis } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { MockDataSource } from './MockDataSource';

describe('MockDataSource analysis', () => {
  it('a video made from an engine upload starts as analyzing', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    const v = await ds.createVideo({ episode: 'Dr Sandy vs Dr Ben', styleId: 'black', by: 'imelda', src: '/media/abc', engineId: 'abc' });
    expect(v.status).toBe('analyzing');
    expect(v.engineId).toBe('abc');
  });

  it('completeAnalysis fills the edit, hook ideas and corrections, then waits for a hook', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    const v = await ds.createVideo({ episode: 'Dr Sandy vs Dr Ben', styleId: 'black', by: 'imelda', src: '/media/abc', engineId: 'abc' });
    const done = await ds.completeAnalysis(v.videoId, fixtureAnalysis);
    expect(done.status).toBe('hook_pending');
    expect(done.edl?.questions[0]?.text).toMatch(/triad/);
    expect(done.corrections?.[0]?.fixed).toBe('Ascending cholangitis');
    const hooks = await ds.getHookSuggestions(v.videoId);
    expect(hooks.map((h) => h.text)).toEqual(fixtureAnalysis.hooks.map((h) => h.text));
    expect(hooks[0]!.rank).toBe(1);
  });
});

describe('MockDataSource transcript', () => {
  it('keeps the transcript the engine heard so the editor can read it before picking a hook', async () => {
    const ds = new MockDataSource({ latencyMs: 0 });
    const v = await ds.createVideo({ episode: 'Dr Sandy vs Dr Ben', styleId: 'black', by: 'imelda', src: '/media/abc', engineId: 'abc' });
    const done = await ds.completeAnalysis(v.videoId, fixtureAnalysis, [{ start: 6, end: 8, text: 'A hemicolangitis.' }]);
    expect(done.transcript?.[0]?.text).toBe('A hemicolangitis.');
  });
});
