import { describe, expect, it } from 'vitest';
import { explainCliFailure, extractBrainOutput, extractUsage } from './claude';
import { CLAUDE_MODEL } from './config';
import { run } from './run';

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

describe('explainCliFailure', () => {
  it('says plainly when the usage limit is hit, with the reset time Claude gives', () => {
    const out = JSON.stringify({ is_error: true, subtype: 'success', api_error_status: 429, terminal_reason: 'api_error', result: "You've hit your 5-hour limit · resets 1pm (Asia/Makassar)" });
    expect(explainCliFailure(out)).toBe("Claude is out of usage right now: You've hit your 5-hour limit · resets 1pm (Asia/Makassar)");
  });
  it('reports any other API error with its message and reason', () => {
    const out = JSON.stringify({ is_error: true, api_error_status: 529, terminal_reason: 'api_error', result: 'Overloaded' });
    expect(explainCliFailure(out)).toBe('Claude failed (api_error): Overloaded');
  });
  it('returns null when stdout is not a CLI error, so the original error is kept', () => {
    expect(explainCliFailure('not json')).toBeNull();
    expect(explainCliFailure('')).toBeNull();
    expect(explainCliFailure(JSON.stringify({ is_error: false, subtype: 'success' }))).toBeNull();
  });
});

describe('run', () => {
  it('keeps stdout on a failed command, because claude -p writes its error there, not to stderr', async () => {
    const err = (await run('node', ['-e', "console.log('error-in-stdout'); process.exit(1)"]).catch((e: unknown) => e)) as Error & { stdout?: string };
    expect(err.message).toContain('exited 1');
    expect(err.stdout).toContain('error-in-stdout');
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
