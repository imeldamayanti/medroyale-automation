import { EdlSchema, HOOK_PALETTE_SIZE, TRIAL_HOOK_BOX, type Edl, type StyleId } from '@mr/contracts';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { rawPath, videoDir } from './pipeline';
import { buildReelHtml, CUT_FILE, REEL_HEIGHT, REEL_WIDTH, SFX_FILES, SFX_SECONDS } from './reel';
import { findReelSource } from './reelSource';
import { run } from './run';

/** Instagram's API takes audio up to 128 kbps; 120 leaves room for the container's overhead (128k measured 128.5). */
export const AUDIO_KBPS = 120;
/** Pinned, like the rest of the project (plan §9, item 8). */
export const HYPERFRAMES = 'hyperframes@0.9.30';

/**
 * ffmpeg arguments that cut the raw video to the edit and make it safe for the browser renderer:
 * trimmed to [trimIn, trimOut], turned upright (phones store portrait video rotated), 1080×1920 at 30 fps, H.264 + AAC.
 */
export function cutArgs(raw: string, edl: Edl, out: string): string[] {
  const duration = Math.round((edl.trimOut - edl.trimIn) * 1000) / 1000;
  return [
    '-v', 'error', '-y',
    '-ss', String(edl.trimIn), '-i', raw, '-t', String(duration),
    '-vf', `scale=${REEL_WIDTH}:${REEL_HEIGHT}:force_original_aspect_ratio=increase,crop=${REEL_WIDTH}:${REEL_HEIGHT},fps=30`,
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', `${AUDIO_KBPS}k`, '-ar', '44100',
    out,
  ];
}

/** Our own sounds, synthesised here (nothing from an app or a TV): a bright two-tone "ting" and a low "wrong" buzz. */
export function sfxArgs(kind: 'correct' | 'wrong', out: string): string[] {
  const expr =
    kind === 'correct'
      ? '0.45*(sin(2*PI*1320*t)+0.5*sin(2*PI*1980*t))*exp(-7*t)'
      : '0.4*(sin(2*PI*150*t)+0.6*sin(2*PI*158*t))*exp(-4*t)';
  return ['-v', 'error', '-y', '-f', 'lavfi', '-i', `aevalsrc=${expr}:d=${SFX_SECONDS[kind]}:s=44100`, out];
}

/** Last step: the renderer outputs H.265, so the picture becomes H.264 (what Instagram expects) and the audio gets the bitrate limit. */
export function finishArgs(rendered: string, out: string): string[] {
  return ['-v', 'error', '-y', '-i', rendered, '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', `${AUDIO_KBPS}k`, '-movflags', '+faststart', out];
}

export type ExportStatus = { state: 'rendering' | 'done' | 'failed'; step: string; updatedAt: string; error?: string; seconds?: number };

export const exportDir = (id: string) => path.join(videoDir(id), 'export');
export const exportFile = (id: string) => path.join(exportDir(id), 'reel.mp4');

async function setStatus(id: string, s: Omit<ExportStatus, 'updatedAt'>) {
  await mkdir(exportDir(id), { recursive: true });
  await writeFile(path.join(exportDir(id), 'status.json'), JSON.stringify({ ...s, updatedAt: new Date().toISOString() }, null, 2));
}

export async function readExportStatus(id: string): Promise<ExportStatus | null> {
  try {
    return JSON.parse(await readFile(path.join(exportDir(id), 'status.json'), 'utf8')) as ExportStatus;
  } catch {
    return null;
  }
}

let busy = false;

/**
 * The edit of a trial reel: the whole reel that is already on Instagram, no cuts, no players, no questions, only the new
 * hook on top. The hook colour follows the plan slot so the four trials of a week do not all look the same.
 */
export function trialEdl(seconds: number, hookText: string, rank: number, box: { top: number; height: number; size: number } = TRIAL_HOOK_BOX): Edl {
  return EdlSchema.parse({
    trimIn: 0,
    trimOut: Math.round(seconds * 1000) / 1000,
    cuts: [],
    // The box covers the logo and title baked into the reel that is already on Instagram.
    hook: { text: hookText, colorIndex: (Math.max(1, rank) - 1) % HOOK_PALETTE_SIZE, top: box.top, height: box.height, size: box.size },
    players: { left: '', right: '' },
    questions: [],
    captions: [],
    scoreEvents: [],
    sfx: [],
  });
}

export type TrialExport = {
  workDir: string;
  reelCode: string;
  hookText: string;
  rank: number;
  styleId: StyleId;
  hookBox?: { top: number; height: number; size: number };
  /** ig_media_id of the reel: when set with `cacheDir`, a reel missing from automation/work is downloaded from Instagram. */
  reelId?: string;
  cacheDir?: string;
  igToken?: string;
};

/**
 * Render a trial reel: automation/work/<reelCode>/source.mp4 (read only) or, when that is missing, the reel downloaded
 * from Instagram, with the new hook. The MP4 is saved under the video's own id like any other export (so Download and
 * Send to Drive work the same way).
 */
export async function exportTrial(id: string, o: TrialExport): Promise<void> {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(o.reelCode)) throw new Error('Not a reel code');
  let source = path.join(o.workDir, o.reelCode, 'source.mp4');
  if (o.reelId && o.cacheDir) {
    source = await findReelSource(o.reelCode, o.reelId, { workDir: o.workDir, cacheDir: o.cacheDir, igToken: o.igToken ?? '' });
  } else if (!(await stat(source).catch(() => null))) {
    throw new Error(`The video of reel ${o.reelCode} is not on this Mac (automation/work/${o.reelCode}/source.mp4)`);
  }
  const seconds = Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source])).trim());
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Could not read the length of reel ${o.reelCode}`);
  await exportReel(id, trialEdl(seconds, o.hookText, o.rank, o.hookBox), o.styleId, source);
}

/** The HyperFrames project for an edit: the cut video, our two sounds, and the composition built from the EDL. */
async function buildProject(project: string, raw: string, edl: Edl, styleId: StyleId): Promise<void> {
  await mkdir(path.join(project, 'assets', 'sfx'), { recursive: true });
  await run('ffmpeg', cutArgs(raw, edl, path.join(project, CUT_FILE)), { timeoutMs: 10 * 60_000 });
  await Promise.all((['correct', 'wrong'] as const).map((k) => run('ffmpeg', sfxArgs(k, path.join(project, SFX_FILES[k])))));
  await writeFile(path.join(project, 'index.html'), buildReelHtml(edl, styleId));
  await writeFile(path.join(project, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' } }, null, 2));
}

/** Seconds of the edit the first-frame still needs: enough for the hook at 0.5 s, short so the cut takes a moment. */
export const STILL_SECONDS = 2;

/** The edit cut down to its first STILL_SECONDS (a shorter clip stays as it is). */
export function stillEdl(edl: Edl): Edl {
  return { ...edl, trimOut: Math.min(edl.trimOut, Math.round((edl.trimIn + STILL_SECONDS) * 1000) / 1000) };
}

/** hyperframes snapshot of the frame people see at 0.5 s (plan step 4), and nothing else. Writes `at-0.5s.png`. */
export function snapshotArgs(project: string, outDir: string): string[] {
  return ['--yes', HYPERFRAMES, 'snapshot', project, '--at', '0.5', '--no-end', '--keep', '-o', outDir];
}

export const stillDir = (id: string) => path.join(videoDir(id), 'still');
export const stillFile = (id: string) => path.join(stillDir(id), 'first-frame.png');
/**
 * One job at a time per video. A request identical to the one running (same `key`) shares its result; a different one
 * waits for it and then runs. (The page may ask twice in a row, e.g. React's dev mode, or after a quick colour change.)
 */
export function createJobQueue<T>() {
  /** The newest request per video that has not finished yet (queued or running). */
  const last = new Map<string, { key: string; promise: Promise<T> }>();
  return {
    run(id: string, key: string, job: () => Promise<T>): Promise<T> {
      const prev = last.get(id);
      if (prev && prev.key === key) return prev.promise;
      const promise: Promise<T> = (prev?.promise ?? Promise.resolve())
        .catch(() => undefined)
        .then(job)
        .finally(() => {
          if (last.get(id)?.promise === promise) last.delete(id);
        });
      last.set(id, { key, promise });
      return promise;
    },
  };
}

const stills = createJobQueue<string>();

/**
 * Plan step 4 (T15): the first frame as a real 1080×1920 PNG, from the same composition the MP4 render uses, so what is
 * approved is what gets posted. Takes about 5 s. `source` is a trial reel's video; otherwise the raw upload.
 */
export async function renderStill(id: string, edlInput: unknown, styleId: StyleId, source?: string): Promise<string> {
  const edl = stillEdl(EdlSchema.parse(edlInput));
  const raw = source ?? (await rawPath(id));
  if (!raw) throw new Error('No uploaded video for this id');
  return stills.run(id, JSON.stringify([edl, styleId]), async () => {
    const project = path.join(stillDir(id), 'project');
    await buildProject(project, raw, edl, styleId);
    const out = path.join(stillDir(id), 'snap');
    await run('npx', snapshotArgs(project, out), { timeoutMs: 3 * 60_000 });
    await rename(path.join(out, 'at-0.5s.png'), stillFile(id));
    return stillFile(id);
  });
}

/**
 * Render the edit to `reel.mp4`: cut with ffmpeg, build the HyperFrames composition from the EDL, render, fit the audio.
 * The video is the raw upload of `id`, or `source` for a trial reel.
 */
export async function exportReel(id: string, edlInput: unknown, styleId: StyleId, source?: string): Promise<void> {
  if (busy) throw new Error('Another export is still rendering');
  const edl = EdlSchema.parse(edlInput);
  const raw = source ?? (await rawPath(id));
  if (!raw) throw new Error('No uploaded video for this id');
  busy = true;
  const t0 = Date.now();
  const project = path.join(exportDir(id), 'project');
  try {
    await setStatus(id, { state: 'rendering', step: 'Cutting the video to the edit…' });
    await buildProject(project, raw, edl, styleId);

    await setStatus(id, { state: 'rendering', step: 'Rendering the overlay and sound (HyperFrames)…' });
    const rendered = path.join(exportDir(id), 'rendered.mp4');
    await run('npx', ['--yes', HYPERFRAMES, 'render', project, '-o', rendered, '--quiet'], { timeoutMs: 40 * 60_000 });

    await setStatus(id, { state: 'rendering', step: 'Encoding H.264 and fitting the audio…' });
    await run('ffmpeg', finishArgs(rendered, exportFile(id)), { timeoutMs: 10 * 60_000 });
    await setStatus(id, { state: 'done', step: 'Done', seconds: Math.round((Date.now() - t0) / 1000) });
  } catch (e) {
    await setStatus(id, { state: 'failed', step: 'Failed', error: e instanceof Error ? e.message : String(e) });
    throw e;
  } finally {
    busy = false;
  }
}
