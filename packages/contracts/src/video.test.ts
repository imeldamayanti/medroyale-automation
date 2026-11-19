import { describe, expect, it } from 'vitest';
import { advance, markReady, stepForStatus, stepsFor, VideoSchema, WIZARD_STEPS, type Video } from './video';

const base: Video = {
  videoId: 'v1',
  createdAt: '2026-11-09T10:00:00.000Z',
  createdBy: 'imelda',
  episode: 'SHO vs Registrar',
  styleId: 'blue',
  status: 'hook_pending',
  hookText: '',
  hookSource: 'ai',
  caption: '',
  postAtUk: '2026-11-10T18:00:00.000+00:00',
  trialStrategy: 'SS_PERFORMANCE',
};

describe('stepForStatus', () => {
  it('maps pending statuses to wizard steps', () => {
    expect(stepForStatus('hook_pending')).toBe('hook');
    expect(stepForStatus('first_frame_pending')).toBe('first-frame');
    expect(stepForStatus('edit_pending')).toBe('edit');
    expect(stepForStatus('schedule_pending')).toBe('schedule');
    expect(stepForStatus('posted')).toBe('done');
  });
});

describe('markReady', () => {
  it('makes a scheduled video ready once its final MP4 is on Drive', () => {
    expect(markReady({ ...base, status: 'scheduled', finalDriveId: 'D1' }).status).toBe('ready');
  });

  it('leaves a scheduled video without a final file, and any other status, as it is', () => {
    expect(markReady({ ...base, status: 'scheduled' }).status).toBe('scheduled');
    expect(markReady({ ...base, status: 'editing', finalDriveId: 'D1' }).status).toBe('editing');
    expect(markReady({ ...base, status: 'posted', finalDriveId: 'D1' }).status).toBe('posted');
  });
});

describe('advance', () => {
  it('moves hook_pending to first_frame_pending', () => {
    expect(advance(base, 'aamir').status).toBe('first_frame_pending');
  });
  it('records the schedule approver', () => {
    const v = advance({ ...base, status: 'schedule_pending' }, 'imelda');
    expect(v.status).toBe('scheduled');
    expect(v.scheduleApprovedBy).toBe('imelda');
  });
  it('records the edit approver', () => {
    expect(advance({ ...base, status: 'edit_pending' }, 'aamir').editApprovedBy).toBe('aamir');
  });
  it('throws on failed', () => {
    expect(() => advance({ ...base, status: 'failed' }, 'aamir')).toThrow();
  });
  it('throws past scheduled', () => {
    expect(() => advance({ ...base, status: 'posted' }, 'aamir')).toThrow();
  });
});

import { revise } from './video';

describe('advance with expected status (compare-and-set)', () => {
  it('rejects a stale approval', () => {
    expect(() => advance({ ...base, status: 'schedule_pending' }, 'aamir', 'edit_pending')).toThrow(/stale/i);
  });
  it('accepts a matching expected status', () => {
    expect(advance({ ...base, status: 'edit_pending' }, 'aamir', 'edit_pending').status).toBe('schedule_pending');
  });
});

describe('revise', () => {
  it('sends an approval-pending video back to the hook step', () => {
    expect(revise({ ...base, status: 'first_frame_pending' }, 'hook').status).toBe('hook_pending');
  });
  it('refuses to revise a scheduled video', () => {
    expect(() => revise({ ...base, status: 'scheduled' }, 'hook')).toThrow();
  });
});

describe('trial reels (a reused Full reel: only the hook changes)', () => {
  const trial: Video = { ...base, trial: { weekStart: '2026-11-16', rank: 1, reelId: 'ig1', reelCode: 'ABC', tier: 'Top', why: 'Top.' } };
  it('skip first frame and edit: hook approval goes straight to schedule', () => {
    expect(advance(trial, 'imelda').status).toBe('schedule_pending');
  });
  it('only have the hook and schedule steps', () => {
    expect(stepsFor(trial)).toEqual(['hook', 'schedule']);
    expect(stepsFor(base)).toEqual(WIZARD_STEPS);
  });
  it('can be sent back to the hook after approval', () => {
    expect(revise({ ...trial, status: 'schedule_pending' }, 'hook').status).toBe('hook_pending');
  });
  it('survive the schema', () => {
    expect(VideoSchema.parse(trial).trial?.reelCode).toBe('ABC');
  });
});
