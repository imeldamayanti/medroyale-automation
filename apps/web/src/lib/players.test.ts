import { describe, expect, it } from 'vitest';
import { parsePlayers } from './players';

describe('parsePlayers', () => {
  it('splits "A vs B" into left and right', () => {
    expect(parsePlayers('Dr Ash vs Dr Murshid')).toEqual({ left: 'Dr Ash', right: 'Dr Murshid' });
  });
  it('accepts "vs." and any case', () => {
    expect(parsePlayers('Dr Sam VS. Dr Iain')).toEqual({ left: 'Dr Sam', right: 'Dr Iain' });
  });
  it('drops an episode prefix before a dot or colon', () => {
    expect(parsePlayers('Round of 16, Match 4 · Dr Deniro vs Dr Booth')).toEqual({ left: 'Dr Deniro', right: 'Dr Booth' });
  });
  it('leaves the right side empty without "vs"', () => {
    expect(parsePlayers('Some match')).toEqual({ left: '', right: '' });
  });
});
