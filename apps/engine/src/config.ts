import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
/** Everything the engine writes lives in web-editor/.data (gitignored). */
export const DATA_DIR = process.env.ENGINE_DATA_DIR ?? path.resolve(here, '../../../.data');
export const PORT = Number(process.env.ENGINE_PORT ?? 5181);
export const WHISPER_BIN = process.env.WHISPER_BIN ?? 'whisper-cli';
export const WHISPER_MODEL = process.env.WHISPER_MODEL ?? path.join(os.homedir(), '.cache/hyperframes/whisper/models/ggml-small.en.bin');
export const CLAUDE_BIN = process.env.CLAUDE_BIN ?? 'claude';
/** Model and effort for the analysis call (Claude Code CLI, the user's own subscription). */
export const CLAUDE_MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
export const CLAUDE_EFFORT = process.env.CLAUDE_EFFORT ?? 'medium';
/** Frames go to Claude as ONE contact sheet (one image, one Read), a tile every N seconds, capped so long games stay cheap. */
export const FRAME_EVERY_S = Number(process.env.FRAME_EVERY_S ?? 6);
export const MAX_FRAMES = Number(process.env.MAX_FRAMES ?? 12);
export const SHEET_COLS = 4;
