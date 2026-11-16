import { EdlSchema, type Edl } from '@mr/contracts';
import { tmpdir } from 'node:os';
import { z } from 'zod';
import { explainCliFailure } from './claude';
import { CLAUDE_BIN, CLAUDE_MODEL } from './config';
import { run } from './run';

/** POST /api/revise body: the edit as it is now, what the editor asked for, and how long the source video is. */
export const ReviseSchema = z.object({
  edl: EdlSchema,
  instruction: z.string().trim().min(1).max(500),
  durationS: z.number().positive().max(60 * 60),
});
export type Revise = z.infer<typeof ReviseSchema>;

export type Revision = { edl: Edl; note: string };

type Cli = { is_error?: boolean; subtype?: string; result?: string; structured_output?: unknown };

const num = { type: 'number' } as const;
const str = { type: 'string' } as const;
const side = { type: 'string', enum: ['left', 'right'] } as const;
const obj = (properties: Record<string, unknown>, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });

const edlJsonSchema = obj({
  trimIn: num,
  trimOut: num,
  cuts: { type: 'array', items: obj({ from: num, to: num }) },
  hook: obj({ text: str, colorIndex: { type: 'integer', minimum: 0, maximum: 3 } }),
  players: obj({ left: str, right: str, leftRole: str, rightRole: str }, ['left', 'right']),
  questions: { type: 'array', items: obj({ start: num, end: num, number: { type: 'integer', minimum: 1 }, text: str }) },
  captions: {
    type: 'array',
    items: obj({
      start: num,
      end: num,
      text: str,
      speaker: side,
      answer: { anyOf: [obj({ text: str, verdict: { type: 'string', enum: ['correct', 'wrong'] } }), { type: 'null' }] },
    }),
  },
  scoreEvents: { type: 'array', items: obj({ t: num, side }) },
  sfx: { type: 'array', items: obj({ t: num, kind: { type: 'string', enum: ['correct', 'wrong'] } }) },
});

const outputJsonSchema = obj({ edl: edlJsonSchema, note: str });

export function revisePrompt(r: Revise): string {
  return [
    'You edit a MedRoyale Instagram reel: a quiz match between two doctors. The edit is a JSON object (an EDL). All times are seconds in the source video.',
    `The source video is ${r.durationS} seconds long.`,
    '',
    `The editor asks: ${r.instruction}`,
    '',
    'Current edit:',
    JSON.stringify(r.edl, null, 2),
    '',
    'Apply only what the editor asked. Keep everything else exactly as it is.',
    'Keep trimIn before trimOut and both inside the source video. Plain UK English in any text you write, no exclamation marks.',
    'Return the whole new edit as `edl`, and in `note` one short sentence saying what you changed. If the request cannot be done, return the edit unchanged and say why in `note`.',
  ].join('\n');
}

/** Validate the CLI answer; every failure says what went wrong in words the editor can read. */
export function parseRevision(cli: Cli, durationS: number): Revision {
  if (cli.is_error || cli.subtype !== 'success') throw new Error(`Claude failed (${cli.subtype ?? 'unknown'}): ${cli.result ?? 'no message'}`);
  const parsed = z.object({ edl: EdlSchema, note: z.string() }).safeParse(cli.structured_output);
  if (!parsed.success) throw new Error("Claude's answer did not match the edit shape");
  const { edl, note } = parsed.data;
  if (edl.trimOut > durationS + 0.5) throw new Error(`Claude's edit runs past the end of the video (${edl.trimOut} s of ${durationS} s)`);
  if (edl.trimOut <= edl.trimIn) throw new Error("Claude's edit ends before it starts");
  return { edl, note: note.trim() };
}

export type RunClaude = (prompt: string) => Promise<Cli>;

/** One short Claude Code CLI run, no tools: the edit and the request in, the new edit out. */
export const runClaude: RunClaude = async (prompt) => {
  const args = [
    '-p', prompt,
    '--output-format', 'json',
    '--json-schema', JSON.stringify(outputJsonSchema),
    '--model', CLAUDE_MODEL,
    '--effort', 'low',
    '--setting-sources', 'project',
    '--strict-mcp-config',
    '--disable-slash-commands',
    '--no-session-persistence',
  ];
  const out = await run(CLAUDE_BIN, args, { cwd: tmpdir(), timeoutMs: 3 * 60_000 }).catch((e: unknown) => {
    const why = explainCliFailure((e as { stdout?: string }).stdout ?? '');
    throw why ? new Error(why) : e;
  });
  return JSON.parse(out) as Cli;
};

export async function reviseEdl(r: Revise, ask: RunClaude = runClaude): Promise<Revision> {
  return parseRevision(await ask(revisePrompt(r)), r.durationS);
}
