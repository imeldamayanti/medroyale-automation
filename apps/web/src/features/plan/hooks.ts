import type { Assignment, SourceReel } from './types';

/** Imelda, 9 Nov: hooks are at most 8 words (the PRD's 12 is too long). */
export const MAX_WORDS = 8;

export const wordCount = (hook: string): number => hook.trim().split(/\s+/).filter(Boolean).length;

const tokens = (s: string): string[] =>
  s.toLowerCase().replace(/[^\p{L}\p{N}£]+/gu, ' ').trim().split(' ').filter(Boolean);

const unquote = (s: string): string => s.trim().replace(/^["“'‘]+|["”'’]+$/g, '').trim();

/** Every hook text already written in Notion: the chosen one, the alternatives and the "DO NOT REUSE" quotes. */
export function usedHooks(assignments: Assignment[]): string[] {
  const out = new Set<string>();
  const add = (s: string) => {
    const t = unquote(s);
    if (t) out.add(t);
  };
  for (const a of assignments) {
    for (const line of a.hook.split('\n')) {
      const l = line.trim();
      if (l && !l.startsWith('(')) add(l);
    }
    for (const raw of a.hookChoices.split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('(')) continue;
      if (/^DO NOT REUSE/i.test(line)) {
        const m = line.match(/['"‘“](.+?)['"’”]/);
        if (m) add(m[1]!);
        continue;
      }
      add(line.split(' | ').pop() ?? '');
    }
  }
  return [...out];
}

/** Problems with a hook, empty when it passes. Rules come from the 9 Nov hook analysis and the PRD. */
export function checkHook(hook: string, used: string[]): string[] {
  const h = hook.trim();
  if (!h) return ['Write a hook'];
  const issues: string[] = [];
  const n = wordCount(h);
  if (n > MAX_WORDS) issues.push(`${n} words, max ${MAX_WORDS}`);
  if (h.includes('?')) issues.push('A question loses: use a teasing statement');
  const t = tokens(h);
  const key = t.join(' ');
  if (used.some((u) => tokens(u).join(' ') === key)) {
    issues.push('Already used');
    return issues;
  }
  const grams = new Set<string>();
  for (let i = 0; i + 4 <= t.length; i++) grams.add(t.slice(i, i + 4).join(' '));
  for (const u of used) {
    const ut = tokens(u);
    for (let i = 0; i + 4 <= ut.length; i++) {
      const g = ut.slice(i, i + 4).join(' ');
      if (grams.has(g)) {
        issues.push(`Shares "${g}" with an earlier hook`);
        return issues;
      }
    }
  }
  return issues;
}

export type Stage = 'final' | 'semi' | 'quarter' | 'round16' | 'other';
export type Facts = { stage: Stage; matchNo?: number; prize?: number };

/** What the caption states about the match. The grades on screen are not in the data, so they are typed in. */
export function sourceFacts(reel: Pick<SourceReel, 'name' | 'caption'>): Facts {
  // Only the two title lines say what the video is; further down a caption talks about other rounds ("on to the finals").
  const lines = (reel.caption || reel.name).split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 2);
  const t = lines.join('\n').toLowerCase();
  const spots: [Stage, number][] = /bonus/.test(t) ? [] : [
    ['semi', t.search(/semi/)],
    ['quarter', t.search(/quarter/)],
    ['round16', t.search(/round of 16/)],
    ['final', t.search(/\bfinals?\b/)],
  ];
  // The stage named first wins: "Round of 16 … on to the quarter finals" is a round-of-16 reel.
  const found = spots.filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0];
  const match = t.match(/match\s*(\d+)/);
  const prize = reel.caption.match(/£\s?(\d+)\s*amazon gift card/i);
  return { stage: found ? found[0] : 'other', matchNo: match ? Number(match[1]) : undefined, prize: prize ? Number(prize[1]) : undefined };
}

// Short closing statements. Their first words differ so many hooks can live side by side under the "no 4 shared words" rule.
const CLOSERS = [
  'No mercy', 'Nobody blinks', 'No second chances', 'Nothing to lose', 'Every point counts', 'One goes through',
  'Neither gives an inch', 'Both want it badly', 'Pressure on both', 'Someone will crack', 'No room for mistakes', 'Nobody wants to go home',
];

const OPENERS: Record<Stage, string[]> = {
  final: ['The final', 'Final game', 'One title left'],
  semi: ['Semi-final', 'One game from the final'],
  quarter: ['Quarter-final', 'Last eight'],
  round16: ['Round of 16', 'Last 16'],
  other: ['Two doctors', 'One game', 'Same game'],
};

/** Candidate hooks in the order they are tried. Prize lines first, then "<opener>. <closer>.", then the same with "Two doctors" for context. */
function pool(f: Facts, ranks: string | undefined, offset: number): string[] {
  const out: string[] = [];
  if (!ranks) {
    if (f.prize) out.push(`£${f.prize} on the line. Two doctors. One winner.`, `Two doctors. £${f.prize}. Only one leaves happy.`);
    if (f.stage === 'round16' && f.matchNo) out.push(`Round of 16, Match ${f.matchNo}. Nobody backs down.`);
  }
  const own = OPENERS[f.stage];
  // With grades on screen the line already says who plays, so "Two doctors" would repeat it.
  const openers = [...own, ...OPENERS.other.filter((o) => !own.includes(o))].filter((o) => !(ranks && o === 'Two doctors'));
  // Rotating the closers by `offset` lets the four rows of a week start from different endings.
  const k = ((offset % CLOSERS.length) + CLOSERS.length) % CLOSERS.length;
  const closers = [...CLOSERS.slice(k), ...CLOSERS.slice(0, k)];
  for (const c of closers) for (const o of openers) out.push(ranks ? `${ranks}. ${o}. ${c}.` : `${o}. ${c}.`);
  if (!ranks && f.stage !== 'other') for (const c of closers) for (const o of own) out.push(`${o}. Two doctors. ${c}.`);
  return out;
}

/**
 * Drafts of teasing statements, every one passing checkHook. With the grades on screen ("F3 vs F3") the rank
 * contrast leads, which held best in the first 3 s. Without them the line leans on the stage and prize.
 * This is a template bank, not an AI: it is large, but it is finite, so a Claude-written hook is the long-term answer.
 */
export function draftHooks(facts: Facts, used: string[], ranks?: string, n = 2, offset = 0): string[] {
  const r = ranks?.trim().replace(/\.+$/, '');
  const out: string[] = [];
  for (const h of pool(facts, r, offset)) {
    if (out.includes(h) || checkHook(h, used).length > 0) continue;
    out.push(h);
    if (out.length === n) break;
  }
  return out;
}
