import { describe, expect, it } from 'vitest';
import { HookRewriteSchema, hookRewritePrompt, parseHookRewrite } from './hookWriter';

const req = { context: '16-Doctor Tournament, Round of 16: Match 8. F3 vs F3.', current: 'Round of 16. No second chances.', instruction: 'More tension', used: ['Quarter-final. No mercy.'], n: 3 };

describe('hookRewritePrompt', () => {
  it('carries the reel, the current hook, the instruction and the used hooks', () => {
    const p = hookRewritePrompt(req);
    expect(p).toContain('Match 8');
    expect(p).toContain('Round of 16. No second chances.');
    expect(p).toContain('More tension');
    expect(p).toContain('Quarter-final. No mercy.');
    expect(p).toMatch(/8 words/);
    expect(p).toMatch(/3 hooks/);
  });
  it('still works without an instruction or a current hook', () => {
    const p = hookRewritePrompt({ ...req, current: '', instruction: '' });
    expect(p).not.toContain('Current hook');
    expect(p).not.toContain('Instruction from the editor');
  });
});

describe('HookRewriteSchema', () => {
  it('caps the request size', () => {
    expect(HookRewriteSchema.safeParse({ ...req, used: Array(3000).fill('x') }).success).toBe(false);
    expect(HookRewriteSchema.safeParse({ ...req, n: 9 }).success).toBe(false);
    expect(HookRewriteSchema.safeParse({ context: 'x' }).data).toMatchObject({ current: '', instruction: '', used: [], n: 3 });
  });
});

describe('parseHookRewrite', () => {
  it('returns the hooks from a successful CLI run', () => {
    const out = parseHookRewrite({ is_error: false, subtype: 'success', structured_output: { hooks: [{ text: 'F3 vs F3. One goes home.', reason: 'Rank contrast' }] } });
    expect(out[0]!.text).toBe('F3 vs F3. One goes home.');
  });
  it('explains a failed run in words', () => {
    expect(() => parseHookRewrite({ is_error: true, subtype: 'error', result: 'rate limited' })).toThrow(/rate limited/);
  });
  it('rejects an answer that does not match the shape', () => {
    expect(() => parseHookRewrite({ is_error: false, subtype: 'success', structured_output: { hooks: 'nope' } })).toThrow(/shape/);
  });
});
