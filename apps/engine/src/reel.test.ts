import { fixtureEdl, type Edl } from '@mr/contracts';
import { describe, expect, it } from 'vitest';
import { AUDIO_KBPS, cutArgs, finishArgs, sfxArgs } from './export';
import { buildReelHtml, SFX_FILES, sliceBoundaries } from './reel';

/** Cut at 20 s (question 1), hook 20–23.5, a correct answer at 26–28 and a wrong one at 34–36, ends at 40. */
const edl: Edl = {
  ...fixtureEdl,
  trimIn: 20,
  trimOut: 40,
  hook: { text: 'One revised. One guessed. Spot which.', colorIndex: 0 },
  players: { left: 'Dr Nikita', right: 'Dr Adesa' },
  questions: [{ start: 20, end: 25, number: 1, text: 'What is the typical management of pleurisy?' }],
  captions: [
    { start: 26, end: 28, text: 'Is it Lithium?', speaker: 'left', answer: { text: 'Lithium', verdict: 'correct' } },
    { start: 34, end: 36, text: 'Valproate', speaker: 'right', answer: { text: 'Valproate', verdict: 'wrong' } },
  ],
  scoreEvents: [{ t: 28, side: 'left' }],
  sfx: [
    { t: 28, kind: 'correct' },
    { t: 36, kind: 'wrong' },
  ],
};

const clips = (html: string) => [...html.matchAll(/<div[^>]*data-overlay="(\d+)"[^>]*data-start="([\d.]+)"[^>]*data-duration="([\d.]+)"[^>]*>([\s\S]*?)<\/div><!--\/overlay-->/g)].map((m) => ({ n: Number(m[1]), start: Number(m[2]), duration: Number(m[3]), html: m[4]! }));

describe('sliceBoundaries', () => {
  it('lists every moment something on screen changes, inside the cut, once each', () => {
    expect(sliceBoundaries(edl)).toEqual([20, 23.5, 25, 26, 28, 34, 36, 40]);
  });
});

describe('buildReelHtml', () => {
  const html = buildReelHtml(edl, 'blue');

  it('is a 1080×1920 HyperFrames composition as long as the cut', () => {
    expect(html).toContain('data-composition-id="main"');
    expect(html).toContain('data-width="1080"');
    expect(html).toContain('data-height="1920"');
    expect(html).toMatch(/id="root"[^>]*data-duration="20"/);
    expect(html).toContain('window.__timelines["main"]');
  });

  it('plays the already-cut video with its own sound from the first second', () => {
    expect(html).toMatch(/<video[^>]*src="assets\/cut\.mp4"[^>]*data-start="0"[^>]*data-has-audio="true"/);
  });

  it('turns each stretch of unchanged overlay into one timed clip, counted from the cut', () => {
    const c = clips(html);
    expect(c.map((x) => [x.start, x.duration])).toEqual([
      [0, 3.5],
      [3.5, 1.5],
      [5, 1],
      [6, 2],
      [8, 6],
      [14, 2],
      [16, 4],
    ]);
  });

  it('shows the hook only in the first clip, the question only while it is asked, and each caption only while it is said', () => {
    const c = clips(html);
    expect(c[0]!.html).toContain('Spot which.');
    expect(c[1]!.html).not.toContain('Spot which.');
    expect(c[0]!.html).toContain('1. What is the typical management of pleurisy?');
    expect(c[2]!.html).not.toContain('pleurisy');
    expect(c[3]!.html).toContain('Lithium');
    expect(c[4]!.html).not.toContain('Lithium');
    expect(c[5]!.html).toContain('Valproate');
  });

  it('adds the point after the correct answer', () => {
    const c = clips(html);
    expect(c[3]!.html).toMatch(/data-testid="score-left"[^>]*>.*?>0</);
    expect(c[4]!.html).toMatch(/data-testid="score-left"[^>]*>.*?>1</);
  });

  it('colours a correct answer green and a wrong one red', () => {
    const c = clips(html);
    expect(c[3]!.html).toContain('#00F820');
    expect(c[5]!.html).toContain('#FF453A');
  });

  it('leaves out the editor-only "ting" hint; the sound itself is mixed in', () => {
    expect(html).not.toContain('♪ ting');
  });

  it('places the right sound at each answer, counted from the cut', () => {
    expect(html).toMatch(new RegExp(`<audio[^>]*src="${SFX_FILES.correct}"[^>]*data-start="8"`));
    expect(html).toMatch(new RegExp(`<audio[^>]*src="${SFX_FILES.wrong}"[^>]*data-start="16"`));
  });

  it('draws the black style with the black outline', () => {
    expect(buildReelHtml(edl, 'black')).toContain('0 #000000');
  });
});

describe('export ffmpeg steps', () => {
  it('cuts to the edit, turns it upright at 1080×1920 and keeps audio at or under 128 kbps', () => {
    const a = cutArgs('/in/raw.mov', edl, '/out/cut.mp4');
    expect(a.slice(a.indexOf('-ss'), a.indexOf('-ss') + 2)).toEqual(['-ss', '20']);
    expect(a.slice(a.indexOf('-t'), a.indexOf('-t') + 2)).toEqual(['-t', '20']);
    expect(a[a.indexOf('-vf') + 1]).toContain('1080:1920');
    expect(a[a.indexOf('-b:a') + 1]).toBe(`${AUDIO_KBPS}k`);
    expect(a.at(-1)).toBe('/out/cut.mp4');
  });
  it('makes its own short sounds, one per verdict', () => {
    expect(sfxArgs('correct', 'a.wav').join(' ')).toContain('d=0.6');
    expect(sfxArgs('wrong', 'b.wav').join(' ')).toContain('d=0.45');
  });
  it('finishes as H.264 (what Instagram expects, the renderer outputs H.265) with audio safely under 128 kbps', () => {
    const a = finishArgs('/r.mp4', '/reel.mp4');
    expect(a[a.indexOf('-c:v') + 1]).toBe('libx264');
    expect(a).toContain('yuv420p');
    expect(AUDIO_KBPS).toBeLessThan(128);
    expect(a[a.indexOf('-b:a') + 1]).toBe(`${AUDIO_KBPS}k`);
  });
});
