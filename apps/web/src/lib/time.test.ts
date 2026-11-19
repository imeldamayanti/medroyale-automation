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

import { postTimeLines, weekRange } from './time';

describe('weekRange', () => {
  it('writes Monday to Sunday as one range', () => {
    expect(weekRange('2026-11-09')).toBe('9 – 15 Nov 2026');
    expect(weekRange('2026-11-30')).toBe('30 Nov – 6 Dec 2026');
    expect(weekRange('2026-10-26')).toBe('26 Oct – 1 Nov 2026');
    expect(weekRange('2026-12-28')).toBe('28 Dec 2026 – 3 Jan 2027');
  });
  it('returns the input when it is not a date', () => expect(weekRange('soon')).toBe('soon'));
});

describe('postTimeLines', () => {
  it('splits into a date line and a UK-first time line', () => {
    expect(postTimeLines('2026-11-10T18:00:00.000+00:00')).toEqual({ date: 'Tue 10 Nov', times: '18:00 UK · 02:00 WITA' });
  });
  it('returns a dash for an invalid date', () => {
    expect(postTimeLines('nope')).toEqual({ date: '—', times: '' });
  });
});
