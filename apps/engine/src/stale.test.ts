import { describe, expect, it } from 'vitest';
import { markStale } from './stale';

describe('markStale', () => {
  it('turns a job that was mid-way when the engine stopped into a failure with a reason', () => {
    const s = markStale({ state: 'thinking', step: 'Claude is reading…', updatedAt: 'x' });
    expect(s?.state).toBe('failed');
    expect(s?.error).toMatch(/engine restarted/i);
  });
  it('leaves finished, failed and fresh uploads alone', () => {
    for (const state of ['done', 'failed', 'uploaded'] as const) expect(markStale({ state, step: '', updatedAt: 'x' })).toBeNull();
  });
});
