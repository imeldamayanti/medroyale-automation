import { describe, expect, it } from 'vitest';
import { findHookConflict, hookWordCount, MAX_HOOK_WORDS } from './hookRules';

describe('findHookConflict', () => {
  it('flags an exact repeat that differs only in case and punctuation', () => {
    expect(findHookConflict('when in doubt, ask the consultant', ['When in doubt... ask the consultant.'])).toEqual({
      kind: 'exact',
      with: 'When in doubt... ask the consultant.',
    });
  });
  it('flags 4+ shared consecutive words', () => {
    expect(findHookConflict('F2 vs Registrar. Guess who wins.', ['F2 vs Registrar. Guess who revised longer.'])?.kind).toBe('shared4');
  });
  it('allows a fresh hook', () => {
    expect(findHookConflict('The final. F1 vs F3 for £100.', ['Two F2s. Same training. Only one scores.'])).toBeNull();
  });
  it('allows only 3 shared words', () => {
    expect(findHookConflict('F2 vs Registrar again', ['F2 vs Registrar. Guess who revised longer.'])).toBeNull();
  });
  it('ignores an empty candidate', () => {
    expect(findHookConflict('   ', ['Anything here'])).toBeNull();
  });
});

describe('hookWordCount', () => {
  it('counts words', () => {
    expect(hookWordCount('F2 vs Registrar. Nobody saw this coming.')).toBe(7);
    expect(MAX_HOOK_WORDS).toBe(8);
  });
});
