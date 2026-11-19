import { advance, analysisToEdl, finishAnalysis, revise, screenHooks, type Analysis, type HookSuggestion, type Reel, type StyleId, type UserId, type Video, type VideoPatch, type VideoStatus, type Week } from '@mr/contracts';
import type { DataSource, TrialInput } from './DataSource';
import { retarget, trialHooks, trialVideo } from './trial';
import { parsePlayers } from '../lib/players';
import { seedHookSuggestions, seedPostedHooks, seedReels, seedVideos, seedWeeks } from './seed';

const clone = <T,>(x: T): T => structuredClone(x);

/** In-memory adapter for the prototype. Each instance owns a fresh copy of the seed. */
export class MockDataSource implements DataSource {
  private videos = new Map<string, Video>(seedVideos.map((v) => [v.videoId, clone(v)]));
  private hooks: HookSuggestion[] = clone(seedHookSuggestions);
  private readonly latencyMs: number;
  private counter = 0;

  constructor(opts: { latencyMs?: number } = {}) {
    this.latencyMs = opts.latencyMs ?? 250;
  }

  private wait<T>(value: T): Promise<T> {
    return new Promise((r) => setTimeout(() => r(clone(value)), this.latencyMs));
  }

  listVideos() { return this.wait([...this.videos.values()]); }
  getVideo(id: string) { return this.wait(this.videos.get(id)); }

  createVideo(input: { episode: string; styleId: StyleId; by: UserId; src?: string; durationS?: number; engineId?: string }) {
    const videoId = `new-${Date.now().toString(36)}-${++this.counter}`;
    const template = seedVideos[0]!;
    const v: Video = {
      ...clone(template),
      videoId,
      createdAt: new Date().toISOString(),
      createdBy: input.by,
      episode: input.episode || 'Untitled match',
      styleId: input.styleId,
      status: input.engineId ? 'analyzing' : 'hook_pending',
      engineId: input.engineId,
      hookText: '',
      editApprovedBy: undefined,
      scheduleApprovedBy: undefined,
      permalink: undefined,
      src: input.src,
      poster: undefined,
      durationS: input.durationS,
      caption: '',
      // A real upload starts with an empty edit: no AI yet (task B), so captions/questions are added by hand.
      edl: {
        trimIn: 0,
        trimOut: input.durationS ?? 60,
        cuts: [],
        hook: { text: '', colorIndex: 0 },
        players: parsePlayers(input.episode),
        questions: [],
        captions: [],
        scoreEvents: [],
        sfx: [],
      },
    };
    this.videos.set(videoId, v);
    if (input.engineId) return this.wait(v); // real hooks arrive with completeAnalysis
    const texts = ['F2 vs Registrar. Someone did not revise.', 'Same question. Very different doctors.', 'The Registrar was not ready for this.'];
    texts.forEach((text, i) =>
      this.hooks.push({ videoId, rank: (i + 1) as 1 | 2 | 3, text, reason: 'Rank contrast + tease statement (mock suggestion).', evidenceReelIds: ['r-sho-reg'], retention3s: [67.1, 63.0, 60.0][i] }),
    );
    return this.wait(v);
  }

  async completeAnalysis(id: string, analysis: Analysis, transcript?: { start: number; end: number; text: string }[]) {
    const posted = await this.postedHooks();
    const screened = screenHooks(analysis.hooks, posted);
    this.hooks = this.hooks.filter((h) => h.videoId !== id);
    screened.forEach((h, i) => this.hooks.push({ videoId: id, rank: i + 1, text: h.text, reason: h.reason, evidenceReelIds: [], problem: h.problem }));
    return this.transition(id, (v) => ({
      ...finishAnalysis(v),
      edl: analysisToEdl(analysis, ''),
      contextSummary: analysis.contextSummary,
      corrections: analysis.corrections,
      transcript,
      durationS: v.durationS ?? analysis.trimOut,
    }));
  }

  createTrialVideo(input: TrialInput & { by: UserId }) {
    const v = trialVideo(`t-${Date.now().toString(36)}-${++this.counter}`, new Date().toISOString(), input);
    this.videos.set(v.videoId, v);
    this.hooks.push(...trialHooks(v.videoId, input.hooks));
    return this.wait(v);
  }

  retargetTrial(id: string, input: TrialInput) {
    this.hooks = [...this.hooks.filter((h) => h.videoId !== id), ...trialHooks(id, input.hooks)];
    return this.transition(id, (v) => retarget(v, input));
  }

  continueByHand(id: string) {
    return this.transition(id, (v) => finishAnalysis(v));
  }

  getHookSuggestions(videoId: string) { return this.wait(this.hooks.filter((h) => h.videoId === videoId)); }
  postedHooks() {
    const used: VideoStatus[] = ['scheduled', 'rendering', 'ready', 'posting', 'posted', 'measured'];
    const fromVideos = [...this.videos.values()].filter((v) => used.includes(v.status) && v.hookText).map((v) => v.hookText);
    return this.wait([...new Set([...seedPostedHooks, ...seedReels.map((r) => r.hookText), ...fromVideos])]);
  }

  updateVideo(id: string, patch: VideoPatch) {
    const v = this.videos.get(id);
    if (!v) return Promise.reject(new Error(`No video ${id}`));
    const next = { ...v, ...clone(patch) };
    this.videos.set(id, next);
    return this.wait(next);
  }

  approve(id: string, by: UserId, expected: VideoStatus) {
    return this.transition(id, (v) => advance(v, by, expected));
  }

  revise(id: string, stage: 'hook') {
    return this.transition(id, (v) => revise(v, stage));
  }

  /** Check + write happen synchronously, so a second call already sees the new status. */
  private transition(id: string, fn: (v: Video) => Video) {
    const v = this.videos.get(id);
    if (!v) return Promise.reject(new Error(`No video ${id}`));
    try {
      const next = fn(v);
      this.videos.set(id, next);
      return this.wait(next);
    } catch (e) {
      return Promise.reject(e);
    }
  }

  listReels(): Promise<Reel[]> { return this.wait(seedReels); }
  listWeeks(): Promise<Week[]> { return this.wait(seedWeeks); }
}
