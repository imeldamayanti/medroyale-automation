import { z } from 'zod';
import { EdlSchema } from './edl';

export const VIDEO_STATUSES = [
  'uploaded', 'analyzing', 'hook_pending', 'first_frame_pending', 'editing', 'edit_pending',
  'schedule_pending', 'scheduled', 'rendering', 'ready', 'posting', 'posted', 'measured', 'failed',
] as const;
export type VideoStatus = (typeof VIDEO_STATUSES)[number];

export const StyleIdSchema = z.enum(['blue', 'black']);
export type StyleId = z.infer<typeof StyleIdSchema>;
export const UserIdSchema = z.enum(['imelda', 'aamir']);
export type UserId = z.infer<typeof UserIdSchema>;

export const VideoSchema = z.object({
  videoId: z.string(),
  createdAt: z.string(),
  createdBy: UserIdSchema,
  episode: z.string(),
  styleId: StyleIdSchema,
  status: z.enum(VIDEO_STATUSES),
  contextSummary: z.string().optional(),
  hookText: z.string(),
  hookSource: z.enum(['ai', 'manual']),
  caption: z.string(),
  postAtUk: z.string(),
  trialStrategy: z.enum(['SS_PERFORMANCE', 'MANUAL']),
  rawDriveId: z.string().optional(),
  firstFrameDriveId: z.string().optional(),
  finalDriveId: z.string().optional(),
  durationS: z.number().optional(),
  edlVersion: z.number().optional(),
  editApprovedBy: UserIdSchema.optional(),
  scheduleApprovedBy: UserIdSchema.optional(),
  igMediaId: z.string().optional(),
  permalink: z.string().optional(),
  error: z.string().optional(),
  edl: EdlSchema.optional(),
  /** Id of the raw upload in the local AI engine (apps/engine). */
  engineId: z.string().optional(),
  /** Medical terms the AI changed from the speech-to-text; shown to the editor for checking. */
  corrections: z.array(z.object({ heard: z.string(), fixed: z.string(), at: z.number() })).optional(),
  /** What the speech-to-text heard (raw, before AI corrections), for the editor to read. */
  transcript: z.array(z.object({ start: z.number(), end: z.number(), text: z.string() })).optional(),
  /** Prototype only: local sample media. */
  src: z.string().optional(),
  poster: z.string().optional(),
});
export type Video = z.infer<typeof VideoSchema>;

export const HookSuggestionSchema = z.object({
  videoId: z.string(),
  rank: z.number().int().min(1).max(5),
  text: z.string(),
  reason: z.string(),
  evidenceReelIds: z.array(z.string()),
  retention3s: z.number().optional(),
  /** Why this hook breaks a house rule (repeat, too long), or null. */
  problem: z.string().nullable().optional(),
});
export type HookSuggestion = z.infer<typeof HookSuggestionSchema>;

export const WIZARD_STEPS = ['upload', 'hook', 'first-frame', 'edit', 'schedule'] as const;
export type WizardStep = (typeof WIZARD_STEPS)[number];

export function stepForStatus(s: VideoStatus): WizardStep | 'done' {
  switch (s) {
    case 'uploaded':
    case 'analyzing':
      return 'upload';
    case 'hook_pending':
      return 'hook';
    case 'first_frame_pending':
      return 'first-frame';
    case 'editing':
    case 'edit_pending':
      return 'edit';
    case 'schedule_pending':
      return 'schedule';
    default:
      return 'done';
  }
}

const NEXT: Partial<Record<VideoStatus, VideoStatus>> = {
  hook_pending: 'first_frame_pending',
  first_frame_pending: 'editing',
  editing: 'schedule_pending',
  edit_pending: 'schedule_pending',
  schedule_pending: 'scheduled',
};

/**
 * Approve the current step. Prototype: approving `editing` skips straight past `edit_pending`.
 * `expected` is compare-and-set: a double click or a stale tab must not approve the next step unseen.
 */
export function advance(v: Video, by: UserId, expected?: VideoStatus): Video {
  if (expected && v.status !== expected) throw new Error(`Stale approval: video is "${v.status}", not "${expected}"`);
  const next = NEXT[v.status];
  if (!next) throw new Error(`Cannot approve a video in status "${v.status}"`);
  const out: Video = { ...v, status: next };
  if (v.status === 'editing' || v.status === 'edit_pending') out.editApprovedBy = by;
  if (v.status === 'schedule_pending') out.scheduleApprovedBy = by;
  return out;
}

const REVISABLE: VideoStatus[] = ['first_frame_pending', 'editing', 'edit_pending', 'schedule_pending'];

/** Send a video back to an earlier step. The only way back; screens never set `status` directly. */
export function revise(v: Video, stage: 'hook'): Video {
  if (!REVISABLE.includes(v.status)) throw new Error(`Cannot revise a video in status "${v.status}"`);
  return stage === 'hook' ? { ...v, status: 'hook_pending' } : v;
}

/** Fields a screen may edit freely. Status and approvers only change through advance/revise. */
export type VideoPatch = Partial<Omit<Video, 'videoId' | 'status' | 'editApprovedBy' | 'scheduleApprovedBy'>>;
