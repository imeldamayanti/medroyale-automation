import { describe, expect, it } from 'vitest';
import { fixtureEdl } from './fixtures';
import { firstFrameTime, overlayAt } from './overlay';

describe('overlayAt', () => {
  it('shows the hook during the first 3.5 s', () => {
    expect(overlayAt(fixtureEdl, 2).hookVisible).toBe(true);
    expect(overlayAt(fixtureEdl, 3.5).hookVisible).toBe(false);
  });
  it('counts score events up to t and centres a correct answer (reference reels)', () => {
    const o = overlayAt(fixtureEdl, 13);
    expect(o.score).toEqual({ left: 1, right: 0 });
    expect(o.caption?.answer?.text).toBe('Lithium');
    expect(o.placement).toBe('center');
  });
  it('puts a wrong answer on the speaker side', () => {
    expect(overlayAt(fixtureEdl, 21).placement).toBe('right');
  });
  it('puts plain speech on the speaker side', () => {
    const edl = { ...fixtureEdl, captions: [{ start: 0, end: 2, text: 'first letter', speaker: 'left' as const, answer: null }] };
    expect(overlayAt(edl, 1).placement).toBe('left');
  });
  it('has no caption between lines', () => {
    const o = overlayAt(fixtureEdl, 16);
    expect(o.caption).toBeNull();
    expect(o.placement).toBeNull();
  });
});

describe('overlayAt after a cut', () => {
  const cut = { ...fixtureEdl, trimIn: 20 };
  it('counts the 3.5 s hook from where the video now starts, not from 0:00 of the raw file', () => {
    expect(overlayAt(cut, 21).hookVisible).toBe(true);
    expect(overlayAt(cut, 23.4).hookVisible).toBe(true);
    expect(overlayAt(cut, 23.5).hookVisible).toBe(false);
  });
});

describe('firstFrameTime', () => {
  it('is half a second into the cut video, so the first frame shows question 1 and not the opening', () => {
    expect(firstFrameTime({ ...fixtureEdl, trimIn: 19.7 })).toBeCloseTo(20.2, 5);
    expect(firstFrameTime(fixtureEdl)).toBe(0.5);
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
