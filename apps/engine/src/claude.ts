import { BrainOutputSchema, type BrainOutput } from '@mr/contracts';
import { CLAUDE_BIN, CLAUDE_EFFORT, CLAUDE_MODEL } from './config';
import { run } from './run';
import { analysisJsonSchema } from './schema';

type CliResult = {
  is_error?: boolean;
  subtype?: string;
  terminal_reason?: string;
  api_error_status?: number;
  result?: string;
  structured_output?: unknown;
  num_turns?: number;
  total_cost_usd?: number;
  usage?: { input_tokens?: number; output_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
};

/** What one analysis cost, so token savings can be measured instead of guessed. */
export type Usage = { turns: number; inputTokens: number; outputTokens: number; cacheWriteTokens: number; cacheReadTokens: number; costUsd: number };

export function extractUsage(cli: CliResult): Usage {
  return {
    turns: cli.num_turns ?? 0,
    inputTokens: cli.usage?.input_tokens ?? 0,
    outputTokens: cli.usage?.output_tokens ?? 0,
    cacheWriteTokens: cli.usage?.cache_creation_input_tokens ?? 0,
    cacheReadTokens: cli.usage?.cache_read_input_tokens ?? 0,
    costUsd: cli.total_cost_usd ?? 0,
  };
}

/** Validate the CLI's JSON result; errors say what went wrong in words. */
export function extractBrainOutput(cli: CliResult): BrainOutput {
  if (cli.is_error || cli.subtype !== 'success') throw new Error(`Claude failed (${cli.subtype ?? 'unknown'}): ${cli.result ?? 'no message'}`);
  const parsed = BrainOutputSchema.safeParse(cli.structured_output);
  if (!parsed.success) throw new Error(`Claude's answer did not match the schema: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  return parsed.data;
}

/**
 * The words behind a failed `claude -p` run, read from its JSON on stdout (the CLI exits 1 and leaves stderr empty).
 * Null when stdout holds no CLI error, so the caller keeps the original error.
 */
export function explainCliFailure(stdout: string): string | null {
  let cli: CliResult;
  try {
    cli = JSON.parse(stdout) as CliResult;
  } catch {
    return null;
  }
  if (!cli || !cli.is_error) return null;
  const msg = cli.result?.trim() || 'no message';
  return cli.api_error_status === 429 ? `Claude is out of usage right now: ${msg}` : `Claude failed (${cli.terminal_reason ?? cli.subtype ?? 'unknown'}): ${msg}`;
}

/** The analysis "brain". Today: Claude Code CLI on this Mac (Imelda's own subscription). Swap for the API SDK later. */
export interface Brain {
  analyze(prompt: string, framesDir: string): Promise<{ output: BrainOutput; usage: Usage }>;
}

export const claudeCliBrain: Brain = {
  async analyze(prompt, framesDir) {
    const args = [
      '-p', prompt,
      '--output-format', 'json',
      '--json-schema', JSON.stringify(analysisJsonSchema),
      '--model', CLAUDE_MODEL,
      '--effort', CLAUDE_EFFORT,
      '--allowedTools', 'Read',
      '--add-dir', framesDir,
      // Isolate from the user's personal hooks, MCP servers and skills.
      '--setting-sources', 'project',
      '--strict-mcp-config',
      '--disable-slash-commands',
      '--no-session-persistence',
    ];
    const out = await run(CLAUDE_BIN, args, { cwd: framesDir, timeoutMs: 10 * 60_000 }).catch((e: unknown) => {
      const why = explainCliFailure((e as { stdout?: string }).stdout ?? '');
      throw why ? new Error(why) : e;
    });
    const cli = JSON.parse(out) as CliResult;
    return { output: extractBrainOutput(cli), usage: extractUsage(cli) };
  },
};
