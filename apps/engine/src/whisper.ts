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
export function whisperArgs(model: string, wavPath: string, outBase: string, prompt: string): string[] {
  return [
    '-m', model, '-f', wavPath, '-ojf', '-of', outBase, '-np', '--prompt', prompt,
    // Quiz audio is a long question, then a short answer. With the default context whisper reads the
    // answer as a repeat of the question and drops it, so each line is heard on its own.
    '-mc', '0',
    // Short answers sit near the silence threshold: let them through.
    '-nth', '0.2',
  ];
}

export async function transcribe(wavPath: string, prompt: string): Promise<Segment[]> {
  const base = path.join(path.dirname(wavPath), 'transcript');
  await run(WHISPER_BIN, whisperArgs(WHISPER_MODEL, wavPath, base, prompt), { timeoutMs: 15 * 60_000 });
  return parseWhisperJson(JSON.parse(await readFile(`${base}.json`, 'utf8')));
}

/** The transcript people and the model read: no filler words, nothing before the cut at `trimIn` seconds. */
export function cleanTranscript(segments: Segment[], trimIn: number): Segment[] {
  return segments
    .filter((s) => s.end > trimIn)
    .map((s) => ({ ...s, text: stripFillers(s.text) }))
    .filter((s) => s.text.length > 0);
}
