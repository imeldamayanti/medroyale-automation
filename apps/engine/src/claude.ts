import { AnalysisSchema, type Analysis } from '@mr/contracts';
import { CLAUDE_BIN, CLAUDE_EFFORT, CLAUDE_MODEL } from './config';
import { run } from './run';
import { analysisJsonSchema } from './schema';

type CliResult = { is_error?: boolean; subtype?: string; result?: string; structured_output?: unknown };

/** Validate the CLI's JSON result; errors say what went wrong in words. */
export function extractAnalysis(cli: CliResult): Analysis {
  if (cli.is_error || cli.subtype !== 'success') throw new Error(`Claude failed (${cli.subtype ?? 'unknown'}): ${cli.result ?? 'no message'}`);
  const parsed = AnalysisSchema.safeParse(cli.structured_output);
  if (!parsed.success) throw new Error(`Claude's answer did not match the schema: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  return parsed.data;
}

/** The analysis "brain". Today: Claude Code CLI on this Mac (Imelda's own subscription). Swap for the API SDK later. */
export interface Brain {
  analyze(prompt: string, framesDir: string): Promise<Analysis>;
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
    return extractAnalysis(JSON.parse(out) as CliResult);
  },
};
