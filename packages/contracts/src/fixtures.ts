import type { Edl } from './edl';

/** Shared test/demo EDL: left player answers correctly at 12 s, right player answers wrong. */
export const fixtureEdl: Edl = {
  trimIn: 0,
  trimOut: 60,
  cuts: [],
  hook: { text: 'F2 vs Registrar. Guess who revised longer.', colorIndex: 0 },
  players: { left: 'Dr Ash', right: 'Dr Murshid', leftRole: 'F2', rightRole: 'Registrar' },
  questions: [{ start: 4, end: 9, number: 1, text: 'Which drug is first-line for long-term mood stabilisation in bipolar disorder?' }],
  captions: [
    { start: 10, end: 14, text: 'Is it Lithium?', speaker: 'left', answer: { text: 'Lithium', verdict: 'correct' } },
    { start: 20, end: 24, text: 'Valproate', speaker: 'right', answer: { text: 'Valproate', verdict: 'wrong' } },
  ],
  scoreEvents: [{ t: 12, side: 'left' }],
  sfx: [{ t: 12, kind: 'correct' }],
};
