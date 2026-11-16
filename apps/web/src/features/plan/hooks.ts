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

const TEASE: Record<Stage, string[]> = {
  final: ['The final. No second chances.', 'One title left.', 'Final game. Nobody blinks.'],
  semi: ['One place left in the final.', 'Semi-final. No second chances.', 'One game from the final.', 'Semi-final. Nobody blinks.'],
  quarter: ['Quarter-final. No second chances.', 'One step from the semis.', 'Quarter-final. Nobody blinks.', 'Last eight. No second chances.'],
  round16: ['Round of 16, no mercy.', 'Nobody wants to go home.', 'Round of 16. Nobody blinks.', 'Last 16. No second chances.'],
  other: ['No second chances.', 'Nobody backs down.', 'Nobody blinks.', 'Everything on this one.'],
};

function noRankLines(f: Facts): string[] {
  const lines: Record<Stage, string[]> = {
    final: ['The final. Two doctors. One champion.', 'One title. Two doctors. No second chances.', 'The final. Nobody blinks.', 'Final game. Two doctors. No mercy.'],
    semi: ['Semi-final. Two doctors. One place left.', 'Two doctors. One place in the final.', 'Semi-final. Nobody blinks.', 'One game from the final. No mercy.'],
    quarter: ['Quarter-final. Two doctors. No second chances.', 'Quarter-final. Nobody wants to go home.', 'Quarter-final. Nobody blinks.', 'Last eight. Two doctors. One goes through.'],
    round16: ['Round of 16. Two doctors. No mercy.', f.matchNo ? `Round of 16, Match ${f.matchNo}. Nobody backs down.` : 'Round of 16. Nobody backs down.', 'Round of 16. Nobody blinks.', 'Last 16. Two doctors. One goes through.'],
    other: ['Two doctors. One game. No mercy.', 'Two doctors. One game. Nobody backs down.', 'Nobody blinks in this one.', 'Everything on one game.', 'One game. Two doctors. Nobody blinks.'],
  };
  const prize = f.prize ? [`£${f.prize} on the line. Two doctors. One winner.`, `Two doctors. £${f.prize}. Only one leaves happy.`] : [];
  return [...prize, ...lines[f.stage], ...lines.other];
}

/**
 * Drafts of teasing statements, every one passing checkHook. With the grades on screen ("F3 vs F3") the rank
 * contrast leads, which held best in the first 3 s. Without them the line leans on the stage and prize.
 */
export function draftHooks(facts: Facts, used: string[], ranks?: string, n = 2): string[] {
  const r = ranks?.trim().replace(/\.+$/, '');
  const pool = r ? [...TEASE[facts.stage], ...TEASE.other].map((t) => `${r}. ${t}`) : noRankLines(facts);
  const out: string[] = [];
  for (const h of pool) {
    if (out.includes(h) || checkHook(h, used).length > 0) continue;
    out.push(h);
    if (out.length === n) break;
  }
  return out;
}
