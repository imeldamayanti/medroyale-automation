import type { Analysis } from '@mr/contracts';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { claudeCliBrain, type Brain } from './claude';
import { DATA_DIR, FRAME_EVERY_S, MAX_FRAMES } from './config';
import { frameInterval } from './http';
import { buildPrompt } from './prompt';
import { run } from './run';
import { transcribe } from './whisper';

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
export type AnalyzeInput = { episode: string; postedHooks: string[]; pastHooks?: { text: string; views: number; retention3s?: number }[] };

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
    const segments = await lap('transcribe', () => transcribe(wav, `MedRoyale medical quiz, UK doctors. ${input.episode}.`));

    await writeStatus(id, { state: 'watching', step: `Taking frames to see who speaks (${segments.length} lines heard)…`, durationS });
    const framesDir = path.join(dir, 'frames');
    await mkdir(framesDir, { recursive: true });
    const every = frameInterval(durationS, FRAME_EVERY_S, MAX_FRAMES);
    await lap('frames', () => run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-vf', `fps=1/${every},scale=360:-1`, '-q:v', '4', path.join(framesDir, 'f-%03d.jpg')]));
    const frameFiles = (await readdir(framesDir)).filter((f) => f.endsWith('.jpg')).sort();
    const frames = frameFiles.map((f, i) => ({ t: i * every, path: path.join(framesDir, f) }));

    await writeStatus(id, { state: 'thinking', step: 'Claude is reading the transcript and frames, fixing medical terms…', durationS });
    const prompt = buildPrompt({ episode: input.episode, durationS, segments, frames, postedHooks: input.postedHooks, pastHooks: input.pastHooks });
    await writeFile(path.join(dir, 'prompt.txt'), prompt);
    const analysis = await lap('claude', () => brain.analyze(prompt, framesDir));
    await writeFile(path.join(dir, 'analysis.json'), JSON.stringify(analysis, null, 2));

    await writeStatus(id, { state: 'done', step: 'Done', durationS, analysis, transcript: segments, timings });
  } catch (e) {
    await writeStatus(id, { state: 'failed', step: 'Failed', durationS, error: e instanceof Error ? e.message : String(e), timings });
  }
}
