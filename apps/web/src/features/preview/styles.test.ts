import { describe, expect, it } from 'vitest';
import { fitSize, outlineShadow, STYLE_TOKENS } from './styles';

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

describe('outlineShadow', () => {
  it('is a ring of 24 evenly spaced shadows, all exactly the outline width from the letter', () => {
    const parts = outlineShadow(1.1, '#1F2F86')!.split(', ');
    expect(parts).toHaveLength(24);
    for (const p of parts) {
      const [x, y] = p.trim().split(' ').map((v) => parseFloat(v));
      expect(Math.hypot(x!, y!)).toBeCloseTo(1.1, 2);
    }
  });
  it('is nothing for a zero-width outline', () => {
    expect(outlineShadow(0, '#000')).toBeUndefined();
  });
});

describe('subtitle layout (Imelda 2026-11-10: centred, 10% lower, ignore the Instagram UI)', () => {
  it('question and speech are centred and sit 10 points lower than before', () => {
    expect(STYLE_TOKENS.blue.question.top).toBeCloseTo(68.2, 5);
    expect(STYLE_TOKENS.black.question.top).toBeCloseTo(68.2, 5);
    expect(STYLE_TOKENS.blue.speech.top).toBeCloseTo(81.4, 5);
    expect(STYLE_TOKENS.black.speech.top).toBeCloseTo(79.5, 5);
    for (const id of ['blue', 'black'] as const) expect(STYLE_TOKENS[id].question.left).toBe(STYLE_TOKENS[id].question.right);
  });
});
