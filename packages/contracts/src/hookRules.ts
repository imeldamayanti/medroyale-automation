export const MAX_HOOK_WORDS = 8;

export type HookConflict = { kind: 'exact' | 'shared4'; with: string };

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}£$€\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function hookWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** A posted hook may never repeat: no exact match, no run of 4+ shared consecutive words. */
export function findHookConflict(candidate: string, posted: string[]): HookConflict | null {
  const cand = words(candidate);
  if (cand.length === 0) return null;
  const candKey = cand.join(' ');
  for (const p of posted) {
    if (words(p).join(' ') === candKey) return { kind: 'exact', with: p };
  }
  for (const p of posted) {
    const padded = ` ${words(p).join(' ')} `;
    for (let i = 0; i + 4 <= cand.length; i++) {
      if (padded.includes(` ${cand.slice(i, i + 4).join(' ')} `)) return { kind: 'shared4', with: p };
    }
  }
  return null;
}
