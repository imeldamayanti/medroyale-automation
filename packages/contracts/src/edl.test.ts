import { describe, expect, it } from 'vitest';
import { EdlSchema } from './edl';
import { fixtureEdl } from './fixtures';


describe('EdlSchema', () => {
  it('accepts a valid EDL', () => {
    expect(EdlSchema.parse(fixtureEdl)).toEqual(fixtureEdl);
  });
  it('rejects a hook color outside the 4-colour palette', () => {
    expect(() => EdlSchema.parse({ ...fixtureEdl, hook: { ...fixtureEdl.hook, colorIndex: 9 } })).toThrow();
  });
  it('rejects unknown top-level keys', () => {
    expect(() => EdlSchema.parse({ ...fixtureEdl, font: 'Comic Sans' })).toThrow();
  });
});
