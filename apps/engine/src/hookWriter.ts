import { tmpdir } from 'node:os';
import { z } from 'zod';
import { explainCliFailure } from './claude';
import { CLAUDE_BIN, CLAUDE_MODEL } from './config';
import { run } from './run';

/** POST /api/hooks/rewrite body. Sizes are capped: the text goes into a prompt. */
export const HookRewriteSchema = z.object({
  /** What the reel is: title, caption, players. */
  context: z.string().min(1).max(4000),
  current: z.string().max(300).default(''),
  /** What the editor wants changed, in their words. Optional. */
  instruction: z.string().max(500).default(''),
  /** Hooks already used on the account: never repeat one. */
  used: z.array(z.string().max(300)).max(2000).default([]),
  n: z.number().int().min(1).max(5).default(3),
});
export type HookRewrite = z.infer<typeof HookRewriteSchema>;

const OutputSchema = z.object({ hooks: z.array(z.object({ text: z.string(), reason: z.string() })).min(1).max(5) });
export type RewrittenHook = z.infer<typeof OutputSchema>['hooks'][number];

const outputJsonSchema = {
  type: 'object',
  properties: { hooks: { type: 'array', minItems: 1, maxItems: 5, items: { type: 'object', properties: { text: { type: 'string' }, reason: { type: 'string' } }, required: ['text', 'reason'], additionalProperties: false } } },
  required: ['hooks'],
  additionalProperties: false,
};

export function hookRewritePrompt(r: HookRewrite): string {
  // Only the newest used hooks: enough to steer away from repeats without a huge prompt.
  const used = r.used.slice(-150);
  return [
    'You write the on-screen hook for a MedRoyale Instagram reel: the text shown in the first 3 seconds of a quiz match between two doctors.',
    `Write ${r.n} hooks.`,
    'Rules: at most 8 words. A teasing statement, never a question. No medical question and no spoiler of who wins. Plain UK English. Never repeat or closely copy a used hook (4 or more words in a row the same counts as a copy).',
    'If the grades of the two doctors are known (for example F3 vs F3, or F2 vs Registrar), opening with that rank contrast keeps viewers best.',
    '',
    `The reel: ${r.context}`,
    ...(r.current.trim() ? [`Current hook: ${r.current.trim()}`] : []),
    ...(r.instruction.trim() ? [`Instruction from the editor: ${r.instruction.trim()}`] : []),
    ...(used.length ? ['', 'Used hooks (do not repeat):', ...used.map((h) => `- ${h}`)] : []),
    '',
    'For each hook give a one-line reason a manager can read.',
  ].join('\n');
}

type Cli = { is_error?: boolean; subtype?: string; result?: string; structured_output?: unknown };

export function parseHookRewrite(cli: Cli): RewrittenHook[] {
  if (cli.is_error || cli.subtype !== 'success') throw new Error(`Claude failed (${cli.subtype ?? 'unknown'}): ${cli.result ?? 'no message'}`);
  const parsed = OutputSchema.safeParse(cli.structured_output);
  if (!parsed.success) throw new Error("Claude's answer did not match the hook shape");
  return parsed.data.hooks;
}

/** One short Claude Code CLI run, no tools: text in, hooks out. */
export async function rewriteHooks(r: HookRewrite): Promise<RewrittenHook[]> {
  const args = [
    '-p', hookRewritePrompt(r),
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
  return parseHookRewrite(JSON.parse(out) as Cli);
}
