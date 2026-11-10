import { BrainOutputSchema, type BrainOutput } from '@mr/contracts';
import { CLAUDE_BIN, CLAUDE_EFFORT, CLAUDE_MODEL } from './config';
import { run } from './run';
import { analysisJsonSchema } from './schema';

type CliResult = {
  is_error?: boolean;
  subtype?: string;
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
    const out = await run(CLAUDE_BIN, args, { cwd: framesDir, timeoutMs: 10 * 60_000 });
    const cli = JSON.parse(out) as CliResult;
    return { output: extractBrainOutput(cli), usage: extractUsage(cli) };
  },
};
