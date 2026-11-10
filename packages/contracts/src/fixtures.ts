import type { Analysis } from './analysis';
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

/** Shared sample engine result (black-style match, Sandy vs Ben). */
export const fixtureAnalysis: Analysis = {
  contextSummary: 'Dr Sandy (F3, left) vs Dr Ben (F3, right). Q1 ascending cholangitis, Q2 macrolides.',
  trimIn: 0.5,
  trimOut: 60,
  players: { left: 'Dr Sandy', right: 'Dr Ben', leftRole: 'F3 (LED)', rightRole: 'F3 (LED)' },
  questions: [{ start: 2, end: 6, number: 1, text: 'The triad of right upper quadrant pain, fever and jaundice indicates what diagnosis?' }],
  captions: [
    { start: 6, end: 8, text: 'Ascending cholangitis', speaker: 'left', answer: { text: 'Ascending cholangitis', verdict: 'correct' } },
    { start: 21, end: 23, text: 'Macrolide?', speaker: 'right', answer: { text: 'Macrolide', verdict: 'wrong' } },
  ],
  scoreEvents: [{ t: 7, side: 'left' }],
  sfx: [{ t: 7, kind: 'correct' }, { t: 22, kind: 'wrong' }],
  hooks: [
    { text: 'Two F3s. One forgot their antibiotics.', reason: 'Rank pairing + tease' },
    { text: 'F3 vs F3. The pressure got to someone.', reason: 'Tension tease' },
    { text: 'Which F3 actually revised?', reason: 'Question form, weaker' },
  ],
  corrections: [{ heard: 'A hemicolangitis', fixed: 'Ascending cholangitis', at: 6 }],
};
