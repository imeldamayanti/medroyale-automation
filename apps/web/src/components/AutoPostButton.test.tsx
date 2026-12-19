import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AutoPostButton, type PostStatus } from './AutoPostButton';

afterEach(cleanup);

const idle: PostStatus = { mode: 'live', armed: [], canArm: true };
const on: PostStatus = { mode: 'live', canArm: true, armed: [{ videoId: 'a', hook: 'Hook A', postAtUk: '2026-11-19T18:00:00.000Z', status: 'ready' }, { videoId: 'b', hook: 'Hook B', postAtUk: '2026-11-21T18:00:00.000Z', status: 'scheduled' }] };

describe('AutoPostButton', () => {
  it('is not there when there is no engine to ask, or no Instagram token', async () => {
    const { container, rerender } = render(<AutoPostButton load={() => Promise.reject(new Error('404'))} pollMs={0} />);
    await waitFor(() => expect(container).toBeEmptyDOMElement());
    rerender(<AutoPostButton load={async () => ({ mode: 'off', armed: [], canArm: false })} pollMs={0} />);
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  it('is still there when this Mac\'s own poster is off, because the cloud poster does the posting', async () => {
    render(<AutoPostButton load={async () => ({ mode: 'off', armed: [], canArm: true })} pollMs={0} />);
    expect(await screen.findByRole('button', { name: 'Auto-post this week' })).toBeInTheDocument();
    expect(screen.queryByText(/Test mode/)).not.toBeInTheDocument();
  });

  it('arms the week with one click, then shows how many are on and when the next one goes out', async () => {
    let status = idle;
    const arm = vi.fn(async (value: boolean) => {
      status = value ? on : idle;
      return { changed: ['a', 'b'], skippedLate: value ? ['old'] : [] };
    });
    render(<AutoPostButton load={async () => status} arm={arm} pollMs={0} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Auto-post this week' }));
    expect(arm).toHaveBeenCalledWith(true);
    expect(await screen.findByText('Auto-post on · 2')).toBeInTheDocument();
    expect(screen.getByText(/Next: Thu 19 Nov, 18:00 UK/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('2 videos armed. 1 too late to post.');
  });

  it('turns it off again', async () => {
    let status = on;
    const arm = vi.fn(async (value: boolean) => {
      status = value ? on : idle;
      return { changed: ['a', 'b'], skippedLate: [] };
    });
    render(<AutoPostButton load={async () => status} arm={arm} pollMs={0} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Turn off' }));
    expect(arm).toHaveBeenCalledWith(false);
    expect(await screen.findByRole('button', { name: 'Auto-post this week' })).toBeInTheDocument();
  });

  it('says plainly when it is only a test run, and shows why a click failed', async () => {
    render(<AutoPostButton load={async () => ({ mode: 'dry-run', armed: [], canArm: true })} arm={async () => { throw new Error('Auto-post needs IG_ACCESS_TOKEN'); }} pollMs={0} />);
    expect(await screen.findByText(/Test mode: it only logs/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Auto-post this week' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Auto-post needs IG_ACCESS_TOKEN');
  });
});
