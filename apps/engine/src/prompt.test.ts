import { describe, expect, it } from 'vitest';
import { buildPrompt } from './prompt';

const input = {
  episode: 'Round of 16 · Dr Sandy vs Dr Ben',
  durationS: 143,
  segments: [{ start: 6, end: 8, text: 'A hemicolangitis.' }],
  frames: [{ t: 8, path: '/data/v1/frames/f-008.jpg' }],
  postedHooks: ['When in doubt... ask the consultant.'],
};

describe('buildPrompt', () => {
  it('includes timed transcript lines, frame paths, players and posted hooks', () => {
    const p = buildPrompt(input);
    expect(p).toContain('[6.0–8.0] A hemicolangitis.');
    expect(p).toContain('8.0 s: /data/v1/frames/f-008.jpg');
    expect(p).toContain('Dr Sandy vs Dr Ben');
    expect(p).toContain('When in doubt... ask the consultant.');
  });
  it('tells the model to correct medical terms and list every correction', () => {
    const p = buildPrompt(input);
    expect(p).toMatch(/speech-to-text/i);
    expect(p).toMatch(/corrections/);
    expect(p).toMatch(/at most 8 words/i);
  });
});
