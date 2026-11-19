import type { JobStatus } from './pipeline';

const RUNNING: JobStatus['state'][] = ['transcribing', 'watching', 'thinking'];

/** A job still "running" when the engine starts was cut off by a restart: report it instead of hanging. */
export function markStale(s: JobStatus): JobStatus | null {
  if (!RUNNING.includes(s.state)) return null;
  return { ...s, state: 'failed', step: 'Failed', error: `The engine restarted while it was "${s.step}" Click "Try the AI again".`, updatedAt: new Date().toISOString() };
}
