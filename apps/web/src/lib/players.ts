/** "Round of 16 · Dr Deniro vs Dr Booth" → { left: 'Dr Deniro', right: 'Dr Booth' }. Empty when there is no "vs". */
export function parsePlayers(episode: string): { left: string; right: string } {
  const tail = episode.split(/[·:]/).pop() ?? '';
  const parts = tail.split(/\s+vs\.?\s+/i);
  if (parts.length < 2) return { left: '', right: '' };
  return { left: parts[0]!.trim(), right: parts.slice(1).join(' vs ').trim() };
}
