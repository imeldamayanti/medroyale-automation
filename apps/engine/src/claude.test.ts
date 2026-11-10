import { describe, expect, it } from 'vitest';
import { extractBrainOutput, extractUsage } from './claude';
import { CLAUDE_MODEL } from './config';

const good = {
  contextSummary: 'x',
  players: { left: 'Dr A', right: 'Dr B' },
  questions: [], captions: [],
  hooks: [{ text: 'F2 vs F2. Only one revised.', reason: 'r' }],
  corrections: [],
};

describe('extractBrainOutput', () => {
  it('returns the validated structured output', () => {
    expect(extractBrainOutput({ is_error: false, subtype: 'success', structured_output: good }).players.left).toBe('Dr A');
  });
  it('explains a CLI error', () => {
    expect(() => extractBrainOutput({ is_error: true, subtype: 'error_during_execution', result: 'rate limited' })).toThrow(/rate limited/);
  });
  it('explains output that does not match the schema', () => {
    expect(() => extractBrainOutput({ is_error: false, subtype: 'success', structured_output: { ...good, hooks: [] } })).toThrow(/hooks/);
  });
});

describe('extractUsage', () => {
  it('reads turns, tokens and cost from the CLI result so every run can be measured', () => {
    expect(
      extractUsage({ num_turns: 3, total_cost_usd: 0.12, usage: { input_tokens: 10, output_tokens: 5, cache_creation_input_tokens: 100, cache_read_input_tokens: 200 } }),
    ).toEqual({ turns: 3, inputTokens: 10, outputTokens: 5, cacheWriteTokens: 100, cacheReadTokens: 200, costUsd: 0.12 });
  });
  it('falls back to zeros when the CLI did not report usage', () => {
    expect(extractUsage({})).toEqual({ turns: 0, inputTokens: 0, outputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0, costUsd: 0 });
  });
});

describe('analysis model', () => {
  it('defaults to Sonnet (cheaper than Opus; set CLAUDE_MODEL to override)', () => {
    expect(CLAUDE_MODEL).toBe('claude-sonnet-5-5');
  });
});
