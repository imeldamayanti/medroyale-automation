import { BrainOutputSchema, finalizeAnalysis, type Analysis } from '@mr/contracts';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileKey, hashText, readCache, writeCache } from './cache';
import { claudeCliBrain, type Brain, type Usage } from './claude';
import { DATA_DIR, FRAME_EVERY_S, MAX_FRAMES, SHEET_COLS } from './config';
import { sheetPlan } from './http';
import { buildPrompt } from './prompt';
import { run } from './run';
import { cleanTranscript, transcribe, type Segment } from './whisper';

export type JobState = 'uploaded' | 'transcribing' | 'watching' | 'thinking' | 'done' | 'failed';
export type JobStatus = {
  state: JobState;
  step: string;
  updatedAt: string;
  durationS?: number;
  error?: string;
  analysis?: Analysis;
  transcript?: { start: number; end: number; text: string }[];
  timings?: Record<string, number>;
  /** Turns, tokens and cost of the Claude call, so token savings can be measured. */
  usage?: Usage;
  /** What was reused from an earlier run of the same video instead of being paid for again. */
  cache?: { transcript: boolean; analysis: boolean };
};

export const videoDir = (id: string) => path.join(DATA_DIR, 'videos', id);

export async function readStatus(id: string): Promise<JobStatus | null> {
  try {
    return JSON.parse(await readFile(path.join(videoDir(id), 'status.json'), 'utf8')) as JobStatus;
  } catch {
    return null;
  }
}

export async function writeStatus(id: string, s: Omit<JobStatus, 'updatedAt'>) {
  await writeFile(path.join(videoDir(id), 'status.json'), JSON.stringify({ ...s, updatedAt: new Date().toISOString() }, null, 2));
}

export async function rawPath(id: string): Promise<string | null> {
  const files = await readdir(videoDir(id)).catch(() => [] as string[]);
  const raw = files.find((f) => f.startsWith('raw.'));
  return raw ? path.join(videoDir(id), raw) : null;
}

async function probeDuration(file: string): Promise<number> {
  const out = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return Math.round(Number(out.trim()) * 10) / 10;
}

let queue: Promise<unknown> = Promise.resolve();

/** One analysis at a time on this Mac; each job writes its progress to status.json. */
export type AnalyzeInput = {
  episode: string;
  postedHooks: string[];
  pastHooks?: { text: string; views: number; retention3s?: number }[];
  /** Ignore the saved Claude answer and ask again (the transcript is still reused). */
  fresh?: boolean;
};

const CACHE_ROOT = path.join(DATA_DIR, 'cache');
/** Bump when the way the audio is heard changes: transcripts saved by an older setup lost the players' answers. */
const TRANSCRIPT_CACHE = 'transcript-v2';
const isSegments = (v: unknown): v is Segment[] => Array.isArray(v) && v.every((s) => s && typeof s.start === 'number' && typeof s.end === 'number' && typeof s.text === 'string');

export function enqueueAnalysis(id: string, input: AnalyzeInput, brain: Brain = claudeCliBrain) {
  const job = queue.then(() => analyze(id, input, brain));
  queue = job.catch(() => undefined);
  return job;
}

async function analyze(id: string, input: AnalyzeInput, brain: Brain) {
  const dir = videoDir(id);
  const timings: Record<string, number> = {};
  const lap = async <T>(name: string, fn: () => Promise<T>) => {
    const t0 = Date.now();
    const out = await fn();
    timings[name] = Math.round((Date.now() - t0) / 100) / 10;
    return out;
  };
  let durationS: number | undefined;
  try {
    const raw = await rawPath(id);
    if (!raw) throw new Error('No uploaded video for this id');
    durationS = await lap('probe', () => probeDuration(raw));

    await writeStatus(id, { state: 'transcribing', step: 'Listening to the audio (speech-to-text)…', durationS });
    const wav = path.join(dir, 'audio.wav');
    await lap('audio', () => run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ar', '16000', '-ac', '1', wav]));
    // Same video bytes as an earlier run: reuse the transcript instead of listening again.
    const key = await fileKey(raw);
    const saved = await readCache(CACHE_ROOT, key, TRANSCRIPT_CACHE);
    const cache = { transcript: isSegments(saved), analysis: false };
    const heard = isSegments(saved) ? saved : await lap('transcribe', () => transcribe(wav, `MedRoyale medical quiz, UK doctors. ${input.episode}.`));
    if (!cache.transcript) await writeCache(CACHE_ROOT, key, TRANSCRIPT_CACHE, heard);
    // Transcript first: filler words ("um", "uh") are removed before anyone, or the model, reads it.
    const segments = cleanTranscript(heard, 0);

    await writeStatus(id, { state: 'watching', step: `Taking frames to see who speaks (${segments.length} lines heard)…`, durationS });
    const framesDir = path.join(dir, 'frames');
    await mkdir(framesDir, { recursive: true });
    const plan = sheetPlan(durationS, FRAME_EVERY_S, MAX_FRAMES, SHEET_COLS);
    const sheetFile = path.join(framesDir, 'sheet.jpg');
    // All frames in ONE image: one Read for the model instead of one per frame.
    await lap('frames', () => run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-vf', `fps=1/${plan.every},scale=320:-2,tile=${plan.cols}x${plan.rows}`, '-frames:v', '1', '-q:v', '4', sheetFile]));

    await writeStatus(id, { state: 'thinking', step: 'Claude is reading the transcript and frames, fixing medical terms…', durationS });
    const prompt = buildPrompt({ episode: input.episode, durationS, segments, sheet: { path: sheetFile, cols: plan.cols, times: plan.times }, postedHooks: input.postedHooks, pastHooks: input.pastHooks });
    await writeFile(path.join(dir, 'prompt.txt'), prompt);
    // Exactly the same prompt for the same video: reuse Claude's answer, zero tokens.
    const brainName = `brain-${hashText(prompt)}`;
    const savedBrain = input.fresh ? null : BrainOutputSchema.safeParse(await readCache(CACHE_ROOT, key, brainName));
    cache.analysis = !!savedBrain?.success;
    const { output, usage } = savedBrain?.success
      ? { output: savedBrain.data, usage: { turns: 0, inputTokens: 0, outputTokens: 0, cacheWriteTokens: 0, cacheReadTokens: 0, costUsd: 0 } }
      : await lap('claude', () => brain.analyze(prompt, framesDir));
    if (!savedBrain?.success) await writeCache(CACHE_ROOT, key, brainName, output);
    // Code, not the model, decides where the video starts (question 1), strips fillers and works out score and sfx.
    const analysis = finalizeAnalysis(output, { durationS });
    await writeFile(path.join(dir, 'analysis.json'), JSON.stringify(analysis, null, 2));

    await writeStatus(id, { state: 'done', step: 'Done', durationS, analysis, transcript: cleanTranscript(segments, analysis.trimIn), timings, usage, cache });
  } catch (e) {
    await writeStatus(id, { state: 'failed', step: 'Failed', durationS, error: e instanceof Error ? e.message : String(e), timings });
  }
}
