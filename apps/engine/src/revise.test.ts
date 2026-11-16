import type { Edl } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { parseRevision, reviseEdl, revisePrompt, ReviseSchema } from './revise';

const edl: Edl = {
  trimIn: 0,
  trimOut: 77.4,
  cuts: [],
  hook: { text: 'Two doctors. Eight questions.', colorIndex: 0 },
  players: { left: 'Dr Frans', right: 'Dr Sajid' },
  questions: [{ start: 0, end: 6.8, number: 1, text: 'What is the first-line treatment?' }],
  captions: [],
  scoreEvents: [],
  sfx: [],
};

const ok = (over: Partial<Edl> = {}, note = 'Start moved to 10 s') => ({ is_error: false, subtype: 'success', structured_output: { edl: { ...edl, ...over }, note } });

describe('ReviseSchema', () => {
  it('needs an edl and a short instruction', () => {
    expect(ReviseSchema.safeParse({ edl, instruction: 'start at 10 s', durationS: 81.5 }).success).toBe(true);
    expect(ReviseSchema.safeParse({ edl, instruction: '  ', durationS: 81.5 }).success).toBe(false);
    expect(ReviseSchema.safeParse({ edl, instruction: 'x'.repeat(501), durationS: 81.5 }).success).toBe(false);
    expect(ReviseSchema.safeParse({ instruction: 'start at 10 s' }).success).toBe(false);
  });
});

describe('revisePrompt', () => {
  it('carries the editor instruction, the current edit and the length of the source video', () => {
    const p = revisePrompt({ edl, instruction: 'start at 10 s', durationS: 81.5 });
    expect(p).toContain('start at 10 s');
    expect(p).toContain('"trimOut": 77.4');
    expect(p).toContain('81.5');
  });
});

describe('parseRevision', () => {
  it('returns the new edit and a one-line note of what changed', () => {
    const r = parseRevision(ok({ trimIn: 10 }), 81.5);
    expect(r.edl.trimIn).toBe(10);
    expect(r.note).toBe('Start moved to 10 s');
  });

  it('says why when Claude failed', () => {
    expect(() => parseRevision({ is_error: true, subtype: 'error_during_execution', result: 'boom' }, 81.5)).toThrow('Claude failed');
  });

  it('refuses an answer that is not a valid edit', () => {
    expect(() => parseRevision({ is_error: false, subtype: 'success', structured_output: { edl: { trimIn: 'x' }, note: 'n' } }, 81.5)).toThrow('did not match');
  });

  it('refuses an edit that runs past the end of the video or ends before it starts', () => {
    expect(() => parseRevision(ok({ trimOut: 200 }), 81.5)).toThrow('past the end');
    expect(() => parseRevision(ok({ trimIn: 50, trimOut: 20 }), 81.5)).toThrow('before it starts');
  });
});

describe('reviseEdl', () => {
  it('runs Claude once with the prompt and returns the parsed revision', async () => {
    const calls: string[] = [];
    const run = async (prompt: string) => {
      calls.push(prompt);
      return ok({ trimIn: 10 });
    };
    const r = await reviseEdl({ edl, instruction: 'start at 10 s', durationS: 81.5 }, run);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('start at 10 s');
    expect(r.edl.trimIn).toBe(10);
  });
});
