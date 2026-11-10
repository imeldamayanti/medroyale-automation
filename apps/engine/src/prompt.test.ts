import { describe, expect, it } from 'vitest';
import { buildPrompt } from './prompt';

const input = {
  episode: 'Round of 16 · Dr Sandy vs Dr Ben',
  durationS: 143,
  segments: [{ start: 6, end: 8, text: 'A hemicolangitis.' }],
  sheet: { path: '/data/v1/frames/sheet.jpg', cols: 4, times: [0, 14, 28] },
  postedHooks: ['When in doubt... ask the consultant.'],
};

describe('buildPrompt', () => {
  it('includes timed transcript lines, frame paths, players and posted hooks', () => {
    const p = buildPrompt(input);
    expect(p).toContain('[6.0–8.0] A hemicolangitis.');
    expect(p).toContain('/data/v1/frames/sheet.jpg');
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

describe('buildPrompt past hooks', () => {
  it('lists hooks that worked before with their numbers, best first, and asks which pattern each idea reuses', () => {
    const p = buildPrompt({
      ...input,
      pastHooks: [
        { text: 'Sandy vs Wood', views: 8500, retention3s: 63 },
        { text: 'When in doubt... ask the consultant.', views: 104800, retention3s: 67.1 },
      ],
    });
    expect(p).toContain('Hooks that worked before');
    expect(p.indexOf('When in doubt... ask the consultant.')).toBeLessThan(p.indexOf('Sandy vs Wood'));
    expect(p).toContain('104.8K views, 3 s retention 67.1%');
    expect(p).toMatch(/which past hook/i);
  });
});

describe('buildPrompt token budget', () => {
  it('shows the frames as one contact sheet with its layout and tile times', () => {
    const p = buildPrompt(input);
    expect(p).toMatch(/4 columns/);
    expect(p).toContain('0, 14, 28');
  });
  it('only asks for what code cannot work out, and treats the opening as noise', () => {
    const p = buildPrompt(input);
    expect(p).not.toMatch(/trimIn|trimOut|scoreEvents|sfx/);
    expect(p).toMatch(/before question 1/i);
    expect(p).toMatch(/filler/i);
  });
  it('sends only the 8 best past hooks and the 30 latest posted ones', () => {
    const past = Array.from({ length: 12 }, (_, i) => ({ text: `past hook ${i}`, views: 1000 + i, retention3s: 50 + i }));
    const posted = Array.from({ length: 40 }, (_, i) => `posted hook ${i}`);
    const p = buildPrompt({ ...input, pastHooks: past, postedHooks: posted });
    expect(p.match(/past hook \d+/g)).toHaveLength(8);
    expect(p).toContain('past hook 11');
    expect(p).not.toContain('past hook 3"');
    expect(p.match(/posted hook \d+/g)).toHaveLength(30);
    expect(p).toContain('posted hook 39');
    expect(p).not.toContain('posted hook 9\n');
  });
});
