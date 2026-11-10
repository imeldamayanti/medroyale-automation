import { AnalysisSchema } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { analysisJsonSchema } from './schema';

describe('analysisJsonSchema', () => {
  it('has the same top-level fields as AnalysisSchema', () => {
    expect(Object.keys(analysisJsonSchema.properties).sort()).toEqual(Object.keys(AnalysisSchema.shape).sort());
  });
});
