import { BrainOutputSchema } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { analysisJsonSchema } from './schema';

describe('analysisJsonSchema', () => {
  it('has the same top-level fields as BrainOutputSchema (what the model writes; the rest is worked out by code)', () => {
    expect(Object.keys(analysisJsonSchema.properties).sort()).toEqual(Object.keys(BrainOutputSchema.shape).sort());
  });
});

describe('analysisJsonSchema size', () => {
  it('does not ask the model for anything code can work out', () => {
    const keys = Object.keys(analysisJsonSchema.properties);
    for (const k of ['trimIn', 'trimOut', 'scoreEvents', 'sfx']) expect(keys).not.toContain(k);
  });
});
