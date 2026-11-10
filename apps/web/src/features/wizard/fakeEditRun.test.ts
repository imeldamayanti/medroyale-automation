import { describe, expect, it } from 'vitest';
import { stepDelay } from './fakeEditRun';

describe('stepDelay', () => {
  it('keeps short edits at a readable pace', () => expect(stepDelay(8)).toBe(700));
  it('finishes a long real edit within ~8 s', () => expect(stepDelay(40) * 40).toBeLessThanOrEqual(8000));
  it('never goes below 120 ms per step', () => expect(stepDelay(500)).toBe(120));
});
