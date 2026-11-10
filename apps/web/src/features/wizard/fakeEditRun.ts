import type { Edl } from '@mr/contracts';

export type EditStepRun = { label: string; apply: (draft: Edl) => Edl };

/** Empty canvas the live edit starts from: same trim, nothing drawn yet. */
export function blankEdl(edl: Edl): Edl {
  return { ...edl, hook: { ...edl.hook, text: '' }, players: { left: '', right: '' }, questions: [], captions: [], scoreEvents: [], sfx: [] };
}

/** Mock of what T16's edit job will stream: one visible change per step. */
export function fakeEditRun(edl: Edl): EditStepRun[] {
  return [
    { label: `Trimmed to ${edl.trimIn.toFixed(1)}–${edl.trimOut.toFixed(1)} s, removed loading screens`, apply: (d) => ({ ...d, trimIn: edl.trimIn, trimOut: edl.trimOut, cuts: edl.cuts }) },
    { label: `Placed the hook: “${edl.hook.text}”`, apply: (d) => ({ ...d, hook: edl.hook }) },
    { label: `Added player names: ${edl.players.left} (left) vs ${edl.players.right} (right)`, apply: (d) => ({ ...d, players: edl.players }) },
    ...edl.questions.map((q) => ({ label: `Question ${q.number} on screen ${q.start.toFixed(1)}–${q.end.toFixed(1)} s`, apply: (d: Edl) => ({ ...d, questions: [...d.questions, q] }) })),
    ...edl.captions.map((c) => ({
      label: `Caption ${c.start.toFixed(0)} s, ${c.speaker} speaker${c.answer ? `: “${c.answer.text}” is ${c.answer.verdict}` : ''}`,
      apply: (d: Edl) => ({ ...d, captions: [...d.captions, c] }),
    })),
    { label: `Score events placed (${edl.scoreEvents.length})`, apply: (d) => ({ ...d, scoreEvents: edl.scoreEvents }) },
    { label: `Sound effects: ${edl.sfx.map((s) => (s.kind === 'correct' ? 'ting' : 'buzz')).join(', ') || 'none'}`, apply: (d) => ({ ...d, sfx: edl.sfx }) },
  ];
}

/** Delay per live-edit step: 0.7 s for short edits, squeezed so a long real edit plays in ~8 s (min 120 ms). */
export function stepDelay(steps: number): number {
  return Math.max(120, Math.min(700, Math.floor(8000 / Math.max(1, steps))));
}
