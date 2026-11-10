import { describe, expect, it } from 'vitest';
import { extractAnalysis } from './claude';

const good = {
  contextSummary: 'x', trimIn: 0, trimOut: 10,
  players: { left: 'Dr A', right: 'Dr B' },
  questions: [], captions: [], scoreEvents: [], sfx: [],
  hooks: [{ text: 'F2 vs F2. Only one revised.', reason: 'r' }],
  corrections: [],
};

describe('extractAnalysis', () => {
  it('returns the validated structured output', () => {
    expect(extractAnalysis({ is_error: false, subtype: 'success', structured_output: good }).players.left).toBe('Dr A');
  });
  it('explains a CLI error', () => {
    expect(() => extractAnalysis({ is_error: true, subtype: 'error_during_execution', result: 'rate limited' })).toThrow(/rate limited/);
  });
  it('explains output that does not match the schema', () => {
    expect(() => extractAnalysis({ is_error: false, subtype: 'success', structured_output: { ...good, hooks: [] } })).toThrow(/hooks/);
  });
});
