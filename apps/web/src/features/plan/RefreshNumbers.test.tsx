import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PlanSource, SyncStatus } from '../../data/planApi';
import { SAMPLE_PLAN_DATA } from './sample';
import { RefreshNumbers } from './RefreshNumbers';

const base = { total: 0, done: 0, created: 0, updated: 0, failed: 0 };
const make = (statuses: SyncStatus[], sync = vi.fn(async (): Promise<SyncStatus> => ({ ...base, state: 'running' }))): PlanSource => {
  let i = 0;
  return {
    load: async () => ({ data: SAMPLE_PLAN_DATA, live: true, note: null }),
    write: vi.fn(),
    sync,
    syncStatus: async () => statuses[Math.min(i++, statuses.length - 1)]!,
  };
};

describe('RefreshNumbers', () => {
  it('starts the refresh, shows progress, then reloads once it is done', async () => {
    const onDone = vi.fn();
    const source = make([
      { ...base, state: 'idle' },
      { ...base, state: 'running', total: 180, done: 40 },
      { ...base, state: 'done', total: 180, done: 180, updated: 178, created: 2 },
    ]);
    render(<RefreshNumbers source={source} onDone={onDone} pollMs={1} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Refresh from Instagram' }));
    expect(source.sync).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('status')).toHaveTextContent('178 reels updated, 2 new');
  });

  it('does not reload for a refresh that finished before the page opened', async () => {
    const onDone = vi.fn();
    render(<RefreshNumbers source={make([{ ...base, state: 'done', total: 5, done: 5, updated: 5 }])} onDone={onDone} pollMs={1} />);
    expect(await screen.findByRole('status')).toHaveTextContent('5 reels updated');
    expect(onDone).not.toHaveBeenCalled();
  });

  it('shows why it cannot run and disables the button', async () => {
    render(<RefreshNumbers source={make([{ ...base, state: 'unavailable', error: 'Refresh needs IG_ACCESS_TOKEN' }])} onDone={vi.fn()} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Refresh needs IG_ACCESS_TOKEN');
    expect(screen.getByRole('button', { name: 'Refresh from Instagram' })).toBeDisabled();
  });

  it('shows the error when the refresh cannot start', async () => {
    const sync = vi.fn(async (): Promise<SyncStatus> => {
      throw new Error('Could not start the refresh (500)');
    });
    render(<RefreshNumbers source={make([{ ...base, state: 'idle' }], sync)} onDone={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Refresh from Instagram' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not start the refresh (500)');
  });
});
