import { fixtureEdl } from '@mr/contracts';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { engine } from '../../data/engine';
import { RealStill } from './RealStill';

vi.mock('../../data/engine', () => ({ engine: { renderStill: vi.fn() } }));
const mocked = vi.mocked(engine);

beforeEach(() => {
  mocked.renderStill.mockReset();
});

describe('RealStill', () => {
  it('asks the engine for the real first frame and shows it', async () => {
    mocked.renderStill.mockResolvedValue('/api/videos/abc123/still?v=1');
    render(<RealStill engineId="abc123" edl={fixtureEdl} styleId="blue" />);
    expect(mocked.renderStill).toHaveBeenCalledWith('abc123', fixtureEdl, 'blue');
    const img = await screen.findByRole('img', { name: /rendered first frame/i });
    expect(img).toHaveAttribute('src', '/api/videos/abc123/still?v=1');
  });

  it('makes it again for a new hook colour', async () => {
    mocked.renderStill.mockResolvedValue('/api/videos/abc123/still?v=1');
    const { rerender } = render(<RealStill engineId="abc123" edl={fixtureEdl} styleId="blue" />);
    await screen.findByRole('img', { name: /rendered first frame/i });
    const recoloured = { ...fixtureEdl, hook: { ...fixtureEdl.hook, colorIndex: 2 } };
    rerender(<RealStill engineId="abc123" edl={recoloured} styleId="blue" />);
    expect(mocked.renderStill).toHaveBeenLastCalledWith('abc123', recoloured, 'blue');
  });

  it('says why when the engine fails, and lets the user try again', async () => {
    mocked.renderStill.mockRejectedValueOnce(new Error('No uploaded video for this id')).mockResolvedValue('/api/videos/abc123/still?v=2');
    render(<RealStill engineId="abc123" edl={fixtureEdl} styleId="blue" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('No uploaded video for this id');
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByRole('img', { name: /rendered first frame/i })).toHaveAttribute('src', '/api/videos/abc123/still?v=2');
  });

  it('shows nothing to render without an upload on the engine', () => {
    render(<RealStill edl={fixtureEdl} styleId="blue" />);
    expect(mocked.renderStill).not.toHaveBeenCalled();
    expect(screen.getByText(/no upload on this mac/i)).toBeInTheDocument();
  });
});
