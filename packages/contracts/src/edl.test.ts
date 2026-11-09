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

describe('EdlSchema players and questions', () => {
  it('accepts player roles shown under the names', () => {
    expect(EdlSchema.parse(fixtureEdl).players.leftRole).toBe('F2');
  });
  it('rejects a question with a non-positive number', () => {
    expect(() => EdlSchema.parse({ ...fixtureEdl, questions: [{ start: 1, end: 2, number: 0, text: 'x' }] })).toThrow();
  });
});
