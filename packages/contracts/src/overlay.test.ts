import { describe, expect, it } from 'vitest';
import { fixtureEdl } from './fixtures';
import { overlayAt } from './overlay';

describe('overlayAt', () => {
  it('shows the hook during the first 3.5 s', () => {
    expect(overlayAt(fixtureEdl, 2).hookVisible).toBe(true);
    expect(overlayAt(fixtureEdl, 3.5).hookVisible).toBe(false);
  });
  it('counts score events up to t and places a correct answer on the speaker side', () => {
    const o = overlayAt(fixtureEdl, 13);
    expect(o.score).toEqual({ left: 1, right: 0 });
    expect(o.caption?.answer?.text).toBe('Lithium');
    expect(o.answerPlacement).toBe('left');
  });
  it('keeps a wrong answer centered', () => {
    expect(overlayAt(fixtureEdl, 21).answerPlacement).toBe('center');
  });
  it('has no caption between lines', () => {
    const o = overlayAt(fixtureEdl, 16);
    expect(o.caption).toBeNull();
    expect(o.answerPlacement).toBeNull();
  });
});

describe('overlayAt questions', () => {
  it('shows the numbered question on screen during its window', () => {
    const o = overlayAt(fixtureEdl, 6);
    expect(o.question?.number).toBe(1);
    expect(o.question?.text).toMatch(/mood stabilisation/);
  });
  it('shows no question outside its window', () => {
    expect(overlayAt(fixtureEdl, 13).question).toBeNull();
  });
});
