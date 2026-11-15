import { describe, expect, it } from 'vitest';
import { formatPostTime } from './time';

describe('formatPostTime', () => {
  it('shows UK time first and WITA second', () => {
    expect(formatPostTime('2026-11-10T18:00:00.000+00:00')).toBe('Tue 10 Nov · 18:00 UK · 02:00 WITA');
  });
  it('handles British Summer Time', () => {
    expect(formatPostTime('2026-07-01T17:00:00.000Z')).toBe('Wed 1 Jul · 18:00 UK · 01:00 WITA');
  });
  it('returns a dash for an invalid date', () => {
    expect(formatPostTime('not a date')).toBe('—');
  });
});

import { isoToUkWall, ukWallToIso } from './time';

describe('UK wall time <-> ISO', () => {
  it('round-trips a winter time', () => {
    expect(isoToUkWall('2026-11-10T18:00:00.000+00:00')).toBe('2026-11-10T18:00');
    expect(ukWallToIso('2026-11-10T18:00')).toBe('2026-11-10T18:00:00.000Z');
  });
  it('applies BST in summer', () => {
    expect(ukWallToIso('2026-07-01T18:00')).toBe('2026-07-01T17:00:00.000Z');
  });
});

import { postTimeLines } from './time';

describe('postTimeLines', () => {
  it('splits into a date line and a UK-first time line', () => {
    expect(postTimeLines('2026-11-10T18:00:00.000+00:00')).toEqual({ date: 'Tue 10 Nov', times: '18:00 UK · 02:00 WITA' });
  });
  it('returns a dash for an invalid date', () => {
    expect(postTimeLines('nope')).toEqual({ date: '—', times: '' });
  });
});
