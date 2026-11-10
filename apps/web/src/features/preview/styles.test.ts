import { describe, expect, it } from 'vitest';
import { fitSize, STYLE_TOKENS } from './styles';

describe('fitSize', () => {
  it('keeps the base size for a short name', () => {
    expect(fitSize('Dr Sajid F1', 4.7)).toBe(4.7);
  });
  it('shrinks a long name so it stays inside its half of the frame', () => {
    const size = fitSize('Dr Murshid Registrar', 4.7);
    expect(size).toBeLessThan(4.7);
    expect(size * 'Dr Murshid Registrar'.length * 0.62).toBeLessThanOrEqual(44.01);
  });
});

describe('score spacing', () => {
  it.each(['blue', 'black'] as const)('%s: the score hugs the name (gap under 1.5 cqw)', (id) => {
    expect(STYLE_TOKENS[id].score.gap).toBeLessThanOrEqual(1.5);
  });
});
