import { describe, expect, it } from 'vitest';
import { AnalysisSchema, finalizeAnalysis, type BrainOutput } from './analysis';
import { stripFillers } from './transcript';

describe('stripFillers', () => {
  it.each([
    ['Um, reassurance', 'Reassurance'],
    ['Okay, uh, NSAIDs', 'Okay, NSAIDs'],
    ['Hmm. Ascending cholangitis', 'Ascending cholangitis'],
    ['It is, erm, hypocalcaemia', 'It is, hypocalcaemia'],
    ['the the NSAIDs', 'the NSAIDs'],
    ['I I think so', 'I think so'],
    ['Uh', ''],
  ])('%s → %s', (input, out) => expect(stripFillers(input)).toBe(out));

  it('keeps real words that look like fillers or repeats', () => {
    expect(stripFillers('ER admission')).toBe('ER admission');
    expect(stripFillers('He had had a stroke')).toBe('He had had a stroke');
  });
});

const raw: BrainOutput = {
  contextSummary: 'x',
  players: { left: 'Dr Nikita', right: 'Dr Adesa' },
  questions: [
    { start: 20, end: 25, number: 1, text: 'What is the typical management of pleurisy?' },
    { start: 51, end: 55, number: 2, text: 'Which tumour marker is associated with pancreatic cancer?' },
  ],
  captions: [
    { start: 5, end: 7, text: 'Okay, you guys ready?', speaker: 'left', answer: null },
    { start: 26, end: 28, text: 'Um, Pleurodesis?', speaker: 'right', answer: { text: 'Pleurodesis', verdict: 'wrong' } },
    { start: 37, end: 39, text: 'Uh', speaker: 'left', answer: null },
    { start: 55, end: 57, text: 'CA 19-9.', speaker: 'right', answer: { text: 'CA 19-9', verdict: 'correct' } },
  ],
  hooks: [{ text: 'F2 vs F3. One forgot.', reason: 'r' }],
  corrections: [
    { heard: 'Pluroplex', fixed: 'pleurisy', at: 20 },
    { heard: 'x', fixed: 'y', at: 3 },
  ],
};

describe('finalizeAnalysis', () => {
  const a = finalizeAnalysis(raw, { durationS: 158 });

  it('cuts straight to question 1 (the opening is noise)', () => {
    expect(a.trimIn).toBeCloseTo(19.7, 5);
    expect(a.captions.every((c) => c.start >= a.trimIn)).toBe(true);
    expect(a.corrections.map((c) => c.at)).toEqual([20]);
  });

  it('starts at 0 when there is no question', () => {
    expect(finalizeAnalysis({ ...raw, questions: [] }, { durationS: 158 }).trimIn).toBe(0);
  });

  it('ends 1.5 s after the last thing on screen, never past the video', () => {
    expect(a.trimOut).toBe(58.5);
    expect(finalizeAnalysis(raw, { durationS: 58 }).trimOut).toBe(58);
  });

  it('removes filler words from captions and drops lines that were only filler', () => {
    expect(a.captions.map((c) => c.text)).toEqual(['Pleurodesis?', 'CA 19-9.']);
  });

  it('works out score events and sound effects from the answers (no model tokens spent on them)', () => {
    expect(a.scoreEvents).toEqual([{ t: 57, side: 'right' }]);
    expect(a.sfx).toEqual([
      { t: 28, kind: 'wrong' },
      { t: 57, kind: 'correct' },
    ]);
  });

  it('returns a valid Analysis', () => {
    expect(() => AnalysisSchema.parse(a)).not.toThrow();
  });
});
