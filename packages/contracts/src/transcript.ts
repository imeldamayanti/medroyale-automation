/** Sounds people make while thinking. They never belong in a caption. */
const FILLERS = new Set(['um', 'umm', 'uhm', 'uh', 'uhh', 'erm', 'ah', 'ahh', 'hmm', 'hmmm', 'hm', 'mm', 'mmm', 'mhm']);
/** Repeats that are real English ("He had had a stroke"), so they are never collapsed. */
const REAL_REPEATS = new Set(['had', 'that']);
const MAX_STUTTER_LENGTH = 4;

const core = (token: string) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const endsWithPunctuation = (token: string) => /[^\p{L}\p{N}]$/u.test(token);

/** "er" is a filler, but "ER" is the emergency room, so only lower-case or sentence-case "er" counts. */
function isFiller(token: string): boolean {
  const word = core(token);
  if (word === 'er' || word === 'Er') return true;
  return FILLERS.has(word.toLowerCase());
}

/**
 * Remove filler words ("um", "uh", "erm", "hmm") and stuttered repeats ("the the") from a spoken line,
 * keeping the rest of the wording and punctuation. Returns '' when nothing else was said.
 */
export function stripFillers(text: string): string {
  const tokens = text.split(/\s+/).filter(Boolean);
  const kept: string[] = [];
  for (const token of tokens) {
    if (isFiller(token)) continue;
    const prev = kept[kept.length - 1];
    const word = core(token).toLowerCase();
    const stutter = prev !== undefined && !endsWithPunctuation(prev) && word.length > 0 && word.length <= MAX_STUTTER_LENGTH && core(prev).toLowerCase() === word && !REAL_REPEATS.has(word);
    if (stutter) continue;
    kept.push(token);
  }
  const out = kept.join(' ');
  const startedCapital = /^\p{Lu}/u.test(tokens[0] ?? '');
  return startedCapital && out ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}
