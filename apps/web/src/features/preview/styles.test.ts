import { describe, expect, it } from 'vitest';
import { fitSize } from './styles';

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
