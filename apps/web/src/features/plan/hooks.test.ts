import { describe, expect, it } from 'vitest';
import { checkHook, draftHooks, sourceFacts, usedHooks, wordCount } from './hooks';
import type { Assignment } from './types';

const asg = (over: Partial<Assignment>): Assignment => ({
  id: 'a', title: 't', phase: 'Done', type: 'Full', rank: 1, weekStart: '2026-11-09', post: null,
  hook: '', hookChoices: '', whyPicked: '', postedUrl: '', note: '', sourceCodes: [], ...over,
});

describe('wordCount', () => {
  it('counts words the way a viewer reads them', () => {
    expect(wordCount('F3 vs F3. Round of 16, no mercy.')).toBe(8);
    expect(wordCount('  ')).toBe(0);
  });
});

describe('usedHooks', () => {
  it('collects the chosen hook, every alternative and the DO NOT REUSE quotes, without scores or notes', () => {
    const used = usedHooks([
      asg({
        hook: 'The final. F1 vs F3 for £100.',
        hookChoices: "not tested, new (chosen) | The final. F1 vs F3 for £100.\n62.6 OK | Sandy vs Wood. Quarter-finals start.\nDO NOT REUSE: 'When in doubt... ask the consultant.' already posted on this video (trial X)\n(cek isi video dulu)",
      }),
      asg({ hook: '(1.07s - 1.20s)\nIt took them 4 rounds to realise this' }),
    ]);
    expect(used).toContain('The final. F1 vs F3 for £100.');
    expect(used).toContain('Sandy vs Wood. Quarter-finals start.');
    expect(used).toContain('When in doubt... ask the consultant.');
    expect(used).toContain('It took them 4 rounds to realise this');
    expect(used.some((u) => u.includes('cek isi video') || u.includes('1.07s'))).toBe(false);
  });
});

describe('checkHook', () => {
  const used = ['F2 vs Registrar. Nobody saw this coming.', 'When in doubt... ask the consultant.'];

  it('passes a fresh statement of up to 8 words', () => {
    expect(checkHook('Both F3s. Neither backs down.', used)).toEqual([]);
  });
  it('asks for a hook when empty', () => expect(checkHook('  ', used)).toEqual(['Write a hook']));
  it('flags more than 8 words', () => expect(checkHook('One two three four five six seven eight nine', used)).toContain('9 words, max 8'));
  it('flags a question', () => expect(checkHook('Who wins this one?', used).join(' ')).toMatch(/question/i));
  it('flags an exact repeat, ignoring case and punctuation', () => expect(checkHook('f2 vs registrar nobody saw this coming', used)).toEqual(['Already used']));
  it('flags a run of 4 shared words with an earlier hook, but not a shorter overlap', () => {
    expect(checkHook('Ask the consultant. In doubt always.', used)).toEqual([]);
    expect(checkHook('Hmm, when in doubt, ask someone', used)[0]).toBe('Shares "when in doubt ask" with an earlier hook');
  });
});

describe('sourceFacts', () => {
  it('reads the stage and match number from the caption', () => {
    expect(sourceFacts({ name: '', caption: '16-Doctor Medic vs Medic Tournament\nQuarter-finals, Match 4🥊🥊\nThe quarter-finals are over! Finals are fast approaching' })).toMatchObject({ stage: 'quarter', matchNo: 4 });
    expect(sourceFacts({ name: '', caption: 'Round of 16: Match 8\nThe first round of 16 is over!' })).toMatchObject({ stage: 'round16', matchNo: 8 });
    expect(sourceFacts({ name: '', caption: '8 Doctors battle it out in this tournament SEMI FINAL - GAME 1' }).stage).toBe('semi');
    expect(sourceFacts({ name: '', caption: 'The Finals of the 16-Doctor Tournament are here!' }).stage).toBe('final');
    expect(sourceFacts({ name: '', caption: 'Did you answer this faster?' }).stage).toBe('other');
  });
  it('reads the stage from the two title lines only, so a mention further down does not turn a bonus game into a final', () => {
    expect(sourceFacts({ name: '', caption: 'Dr. Aamir vs Dr. Chris (bonus game)\nRevision gets different\nA fun game before the finals begin' }).stage).toBe('other');
    expect(sourceFacts({ name: '', caption: 'BONUS GAME! The finals of the tournament are here' }).stage).toBe('other');
  });
  it('takes a prize only from a gift-card line, not from an app leaderboard voucher', () => {
    expect(sourceFacts({ name: '', caption: '16-doctor medic vs medic tournament\n\n£100 Amazon gift card prize' }).prize).toBe(100);
    expect(sourceFacts({ name: '', caption: 'Top player on the leaderboard wins a £25 Amazon voucher.' }).prize).toBeUndefined();
  });
});

describe('draftHooks', () => {
  it('gives two statements of at most 8 words that pass every rule', () => {
    const used = ['£100 on the line. Two doctors. One winner.'];
    const drafts = draftHooks({ stage: 'other', prize: 100 }, used);
    expect(drafts).toHaveLength(2);
    for (const d of drafts) {
      expect(wordCount(d)).toBeLessThanOrEqual(8);
      expect(checkHook(d, used)).toEqual([]);
    }
  });
  it('opens with the rank contrast when the ranks on screen are given', () => {
    const drafts = draftHooks({ stage: 'quarter' }, [], 'F3 vs F3');
    expect(drafts.every((d) => d.startsWith('F3 vs F3. '))).toBe(true);
    expect(drafts.every((d) => wordCount(d) <= 8)).toBe(true);
  });
  it('never runs dry: four rows of the same stage each get a different passing hook', () => {
    for (const stage of ['round16', 'quarter', 'semi', 'final', 'other'] as const) {
      const used = ['F2 vs Registrar. Nobody saw this coming.'];
      const taken: string[] = [];
      for (let row = 0; row < 4; row++) {
        const [hook] = draftHooks({ stage }, [...used, ...taken], undefined, 1);
        expect(hook, `${stage} row ${row}`).toBeTruthy();
        taken.push(hook!);
      }
      expect(new Set(taken).size).toBe(4);
    }
  });
  it('keeps producing fresh hooks after weeks of use: six rounds of four, none repeated or sharing 4 words', () => {
    for (const stage of ['round16', 'quarter', 'final'] as const) {
      const used = ['F2 vs Registrar. Nobody saw this coming.'];
      for (let round = 0; round < 6; round++) {
        const taken: string[] = [];
        for (let row = 0; row < 4; row++) {
          const [hook] = draftHooks({ stage }, [...used, ...taken], undefined, 1);
          expect(hook, `${stage} round ${round} row ${row}`).toBeTruthy();
          expect(checkHook(hook!, [...used, ...taken])).toEqual([]);
          taken.push(hook!);
        }
        used.push(...taken);
      }
    }
  });
  it('starts from a different closing line per offset, so four rows in a week do not all end alike', () => {
    const firsts = [0, 1, 2, 3].map((offset) => draftHooks({ stage: 'round16' }, [], undefined, 1, offset)[0]);
    expect(new Set(firsts).size).toBe(4);
  });
  it('never repeats a used hook', () => {
    const first = draftHooks({ stage: 'final' }, []);
    const second = draftHooks({ stage: 'final' }, first);
    expect(second.some((d) => first.includes(d))).toBe(false);
  });
});
