import { describe, expect, it } from 'vitest';
import { frameInterval, parseRange, sheetPlan } from './http';

describe('parseRange', () => {
  it('parses an open-ended range', () => expect(parseRange('bytes=100-', 1000)).toEqual({ start: 100, end: 999 }));
  it('parses a closed range', () => expect(parseRange('bytes=0-99', 1000)).toEqual({ start: 0, end: 99 }));
  it('clamps the end to the file size', () => expect(parseRange('bytes=900-5000', 1000)).toEqual({ start: 900, end: 999 }));
  it('rejects a start past the end of the file', () => expect(parseRange('bytes=2000-', 1000)).toBeNull());
  it('returns null without a header', () => expect(parseRange(undefined, 1000)).toBeNull());
});

describe('frameInterval', () => {
  it('uses the default step for short videos', () => expect(frameInterval(60, 6, 24)).toBe(6));
  it('spreads frames out so long videos stay under the cap', () => expect(frameInterval(600, 6, 24)).toBe(25));
});

describe('sheetPlan (one contact sheet instead of a separate image per frame)', () => {
  it('spreads at most 12 tiles over a long video in 4 columns', () => {
    const p = sheetPlan(158.2, 6, 12, 4);
    expect(p.every).toBe(14);
    expect(p.times).toHaveLength(12);
    expect(p.times[0]).toBe(0);
    expect(p.times[11]).toBe(154);
    expect(p.cols).toBe(4);
    expect(p.rows).toBe(3);
  });
  it('uses the default step and fewer rows for a short video', () => {
    const p = sheetPlan(30, 6, 12, 4);
    expect(p.times).toEqual([0, 6, 12, 18, 24]);
    expect(p.rows).toBe(2);
  });
});
