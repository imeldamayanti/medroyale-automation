import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// web-editor/.env (gitignored) holds secrets such as NOTION_TOKEN; without it the shell environment is used.
try {
  process.loadEnvFile(path.resolve(here, '../../../.env'));
} catch {
  /* no .env file */
}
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
/** Weekly plan (temporary Notion source). The token is a secret: it is never logged or sent to the browser. */
export const NOTION_TOKEN = process.env.NOTION_TOKEN ?? '';
export const NOTION_SOURCES_DB = process.env.NOTION_SOURCES_DB ?? '3f9c0856-11cd-817a-bfd0-f91f6c0a5dfa';
/** Reel pictures: Instagram's own thumbnail (needs the token) or a frame of the source video kept in automation/work (read only). */
export const IG_ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN ?? '';
/**
 * Auto-post to Instagram: `off`, `dry-run` (the default: only logs what it would post) or `live` (posts for real).
 * Live needs IG_ACCESS_TOKEN with the instagram_business_content_publish scope. A video more than IG_MAX_LATE_HOURS past its time is never posted.
 */
export const IG_AUTOPOST = (['off', 'dry-run', 'live'] as const).find((m) => m === process.env.IG_AUTOPOST) ?? 'dry-run';
export const IG_MAX_LATE_HOURS = Number(process.env.IG_MAX_LATE_HOURS ?? 3);
/**
 * Wake-ups for the cloud poster (wakeups.ts): one Upstash QStash call per post time runs the GitHub poster workflow at that
 * moment, instead of a cron checking every few minutes. Both tokens are secrets: never logged or sent to the browser.
 * QSTASH_URL is the one the Upstash console shows next to the token. GH_DISPATCH_TOKEN = fine-grained GitHub token,
 * this repo only, permission "Actions: Read and write".
 */
export const QSTASH_TOKEN = process.env.QSTASH_TOKEN ?? '';
export const QSTASH_URL = process.env.QSTASH_URL ?? 'https://qstash.upstash.io';
export const GH_DISPATCH_TOKEN = process.env.GH_DISPATCH_TOKEN ?? '';
export const POSTER_REPO = process.env.POSTER_REPO ?? 'imeldamayanti/medroyale-automation';
export const POSTER_WORKFLOW = process.env.POSTER_WORKFLOW ?? 'ig-poster.yml';
export const POSTER_REF = process.env.POSTER_REF ?? 'main';
export const AUTOMATION_WORK_DIR = process.env.AUTOMATION_WORK_DIR ?? path.resolve(here, '../../../../automation/work');
/** Google login as the office account (OAuth Desktop client). The secret is private: never logged or sent to the browser. */
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? '';
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? '';
export const GOOGLE_SHEET_URL = process.env.GOOGLE_SHEET_URL ?? '';
export const GOOGLE_DRIVE_FOLDER_URL = process.env.GOOGLE_DRIVE_FOLDER_URL ?? '';
export const GOOGLE_TOKEN_FILE = path.join(DATA_DIR, 'google-token.json');
export const NOTION_ASSIGNMENTS_DB = process.env.NOTION_ASSIGNMENTS_DB ?? '11cc0856-11cd-822c-81b0-817f7bc0746a';
