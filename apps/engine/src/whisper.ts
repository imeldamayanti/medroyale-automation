import { stripFillers } from '@mr/contracts';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { WHISPER_BIN, WHISPER_MODEL } from './config';
import { run } from './run';

export type Segment = { start: number; end: number; text: string };

type WhisperJson = { transcription: { offsets: { from: number; to: number }; text: string }[] };

export function parseWhisperJson(json: WhisperJson): Segment[] {
  return json.transcription
    .map((s) => ({ start: s.offsets.from / 1000, end: s.offsets.to / 1000, text: s.text.trim() }))
    .filter((s) => s.text.length > 0);
}

/**
 * whisper.cpp on a 16 kHz mono wav. `prompt` biases spelling (player names, medical vocabulary);
 * it does not stop mistakes, which is why Claude corrects the transcript afterwards.
 */
export async function transcribe(wavPath: string, prompt: string): Promise<Segment[]> {
  const base = path.join(path.dirname(wavPath), 'transcript');
  await run(WHISPER_BIN, ['-m', WHISPER_MODEL, '-f', wavPath, '-ojf', '-of', base, '-np', '--prompt', prompt], { timeoutMs: 15 * 60_000 });
  return parseWhisperJson(JSON.parse(await readFile(`${base}.json`, 'utf8')));
}

/** The transcript people and the model read: no filler words, nothing before the cut at `trimIn` seconds. */
export function cleanTranscript(segments: Segment[], trimIn: number): Segment[] {
  return segments
    .filter((s) => s.end > trimIn)
    .map((s) => ({ ...s, text: stripFillers(s.text) }))
    .filter((s) => s.text.length > 0);
}
