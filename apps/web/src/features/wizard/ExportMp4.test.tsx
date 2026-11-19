import { fixtureEdl } from '@mr/contracts';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as driveApi from '../../data/driveApi';
import { engine } from '../../data/engine';
import { ExportMp4 } from './ExportMp4';

vi.mock('../../data/engine', () => ({
  engine: { exportReel: vi.fn(), exportStatus: vi.fn(), exportUrl: (id: string) => `/export/${id}` },
}));

vi.mock('../../data/driveApi', () => ({
  sendEditedToDrive: vi.fn(),
  editedUploadPercent: vi.fn(),
  driveFileUrl: (id: string) => `https://drive.google.com/file/d/${id}/view`,
}));

const mocked = vi.mocked(engine);
const drive = vi.mocked(driveApi);

beforeEach(() => {
  mocked.exportReel.mockReset().mockResolvedValue(undefined);
  // The first status read is the one made when the card opens: nothing exported yet.
  mocked.exportStatus.mockReset().mockRejectedValueOnce(new Error('Export status 404'));
  drive.sendEditedToDrive.mockReset();
  drive.editedUploadPercent.mockReset().mockResolvedValue(null);
});

describe('ExportMp4', () => {
  it('sends the current edit and style to the engine, shows progress, then offers the MP4', async () => {
    mocked.exportStatus
      .mockResolvedValueOnce({ state: 'rendering', step: 'Rendering the overlay and sound (HyperFrames)…' })
      .mockResolvedValue({ state: 'done', step: 'Done', seconds: 190 });
    // Slow enough that the "rendering" line is on screen before the next poll says done, even on a busy machine.
    render(<ExportMp4 engineId="abc123" edl={fixtureEdl} styleId="blue" pollMs={60} />);

    await userEvent.click(screen.getByRole('button', { name: /export mp4/i }));
    expect(mocked.exportReel).toHaveBeenCalledWith('abc123', fixtureEdl, 'blue');
    expect(await screen.findByText(/Rendering the overlay/)).toBeInTheDocument();

    const link = await screen.findByRole('link', { name: /download mp4/i });
    expect(link).toHaveAttribute('href', '/export/abc123');
  });

  it('says why an export failed', async () => {
    mocked.exportStatus.mockResolvedValue({ state: 'failed', step: 'Failed', error: 'ffmpeg exited 1' });
    render(<ExportMp4 engineId="abc123" edl={fixtureEdl} styleId="black" pollMs={5} />);
    await userEvent.click(screen.getByRole('button', { name: /export mp4/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('ffmpeg exited 1');
  });

  it('cannot export a video that never went through the local engine', () => {
    render(<ExportMp4 edl={fixtureEdl} styleId="blue" />);
    expect(screen.getByRole('button', { name: /export mp4/i })).toBeDisabled();
    expect(mocked.exportReel).not.toHaveBeenCalled();
  });

  describe('Download and Send to Drive', () => {
    const exported = () => mocked.exportStatus.mockReset().mockResolvedValue({ state: 'done', step: 'Done', seconds: 110 });

    it('offers both once an export exists, also after a refresh, and not before', async () => {
      const { unmount } = render(<ExportMp4 engineId="abc123" videoId="v-1" edl={fixtureEdl} styleId="blue" pollMs={5} />);
      await waitFor(() => expect(mocked.exportStatus).toHaveBeenCalled());
      expect(screen.queryByRole('button', { name: /send to google drive/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /download mp4/i })).not.toBeInTheDocument();
      unmount();

      exported();
      render(<ExportMp4 engineId="abc123" videoId="v-1" edl={fixtureEdl} styleId="blue" pollMs={5} />);
      expect(await screen.findByRole('link', { name: /download mp4/i })).toHaveAttribute('href', '/export/abc123');
      expect(screen.getByRole('button', { name: /send to google drive/i })).toBeEnabled();
    });

    it('sends the MP4 to Drive, shows the progress, then links to the file', async () => {
      exported();
      let finish!: (v: { driveId: string }) => void;
      drive.sendEditedToDrive.mockReturnValue(new Promise((r) => (finish = r)));
      drive.editedUploadPercent.mockResolvedValue(40);
      render(<ExportMp4 engineId="abc123" videoId="v-1" edl={fixtureEdl} styleId="blue" pollMs={5} />);
      await userEvent.click(await screen.findByRole('button', { name: /send to google drive/i }));
      expect(drive.sendEditedToDrive).toHaveBeenCalledWith('v-1');
      expect(await screen.findByText(/Sending to Drive.*40%/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /send to google drive/i })).toBeDisabled();
      finish({ driveId: 'DRIVE-1' });
      const link = await screen.findByRole('link', { name: /open in drive/i });
      expect(link).toHaveAttribute('href', 'https://drive.google.com/file/d/DRIVE-1/view');
      expect(screen.getByText(/Saved to Drive/)).toBeInTheDocument();
    });

    it('says why the send failed and lets the editor send again', async () => {
      exported();
      drive.sendEditedToDrive.mockRejectedValueOnce(new Error('The upload to Drive failed: offline')).mockResolvedValueOnce({ driveId: 'D2' });
      render(<ExportMp4 engineId="abc123" videoId="v-1" edl={fixtureEdl} styleId="blue" pollMs={5} />);
      await userEvent.click(await screen.findByRole('button', { name: /send to google drive/i }));
      expect(await screen.findByRole('alert')).toHaveTextContent('offline');
      await userEvent.click(screen.getByRole('button', { name: /send to google drive/i }));
      expect(await screen.findByRole('link', { name: /open in drive/i })).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('links to the file already on Drive when the video knows it', async () => {
      exported();
      render(<ExportMp4 engineId="abc123" videoId="v-1" finalDriveId="OLD" edl={fixtureEdl} styleId="blue" pollMs={5} />);
      expect(await screen.findByRole('link', { name: /open in drive/i })).toHaveAttribute('href', 'https://drive.google.com/file/d/OLD/view');
    });

    it('has no Send button for a video that is not saved with an id', async () => {
      exported();
      render(<ExportMp4 engineId="abc123" edl={fixtureEdl} styleId="blue" pollMs={5} />);
      await screen.findByRole('link', { name: /download mp4/i });
      expect(screen.queryByRole('button', { name: /send to google drive/i })).not.toBeInTheDocument();
    });
  });

  it('renders with startExport when given one (a trial reel has no edit), under the id it was given', async () => {
    const startExport = vi.fn().mockResolvedValue(undefined);
    mocked.exportStatus.mockResolvedValueOnce({ state: 'rendering', step: 'Cutting the video to the edit…' }).mockResolvedValue({ state: 'done', step: 'Done', seconds: 90 });
    render(<ExportMp4 engineId="t-abc123-1" videoId="t-abc123-1" startExport={startExport} pollMs={60} />);
    await userEvent.click(screen.getByRole('button', { name: /export mp4/i }));
    expect(startExport).toHaveBeenCalledTimes(1);
    expect(mocked.exportReel).not.toHaveBeenCalled();
    expect(await screen.findByRole('link', { name: /download mp4/i })).toHaveAttribute('href', '/export/t-abc123-1');
  });

  it('follows an export that is already rendering when the card opens (Approve started it)', async () => {
    mocked.exportStatus.mockReset()
      .mockResolvedValueOnce({ state: 'rendering', step: 'Rendering the overlay and sound (HyperFrames)…' })
      .mockResolvedValue({ state: 'done', step: 'Done', seconds: 100 });
    render(<ExportMp4 engineId="abc123" videoId="v-1" edl={fixtureEdl} styleId="blue" pollMs={60} />);
    expect(await screen.findByText(/Rendering the overlay/)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /download mp4/i })).toBeInTheDocument();
  });

  describe('one-button mode (settingsKey)', () => {
    const done = () => mocked.exportStatus.mockReset().mockResolvedValue({ state: 'done', step: 'Done', seconds: 150, updatedAt: '2026-11-17T08:00:04Z' });

    it('offers Download, with a player, when the render matches the settings (no Export button)', async () => {
      done();
      render(<ExportMp4 engineId="t-1" videoId="t-1" startExport={vi.fn()} settingsKey="a" pollMs={5} />);
      expect(await screen.findByRole('link', { name: /download mp4/i })).toHaveAttribute('href', '/export/t-1');
      expect(screen.queryByRole('button', { name: /export/i })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Render again' })).toBeEnabled();
      expect(document.querySelector('video')).toHaveAttribute('src', '/export/t-1?v=2026-11-17T08%3A00%3A04Z');
    });

    it('offers only Render MP4 before there is a file', async () => {
      render(<ExportMp4 engineId="t-1" videoId="t-1" startExport={vi.fn()} settingsKey="a" pollMs={5} />);
      expect(await screen.findByRole('button', { name: 'Render MP4' })).toBeEnabled();
      expect(screen.queryByRole('link', { name: /download mp4/i })).not.toBeInTheDocument();
      expect(document.querySelector('video')).toBeNull();
    });

    it('turns into Render again when the settings change, and back to Download after the new render', async () => {
      done();
      const startExport = vi.fn().mockResolvedValue(undefined);
      const { rerender } = render(<ExportMp4 engineId="t-1" videoId="t-1" startExport={startExport} settingsKey="a" pollMs={5} />);
      await screen.findByRole('link', { name: /download mp4/i });
      rerender(<ExportMp4 engineId="t-1" videoId="t-1" startExport={startExport} settingsKey="b" pollMs={5} />);
      expect(screen.queryByRole('link', { name: /download mp4/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /send to google drive/i })).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Render again' }));
      expect(startExport).toHaveBeenCalledTimes(1);
      expect(await screen.findByRole('link', { name: /download mp4/i })).toBeInTheDocument();
    });
  });

  it('shows an engine that refuses the request', async () => {
    mocked.exportReel.mockRejectedValue(new Error('Another export is still rendering'));
    render(<ExportMp4 engineId="abc123" edl={fixtureEdl} styleId="blue" pollMs={5} />);
    await userEvent.click(screen.getByRole('button', { name: /export mp4/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Another export is still rendering'));
  });
});

describe('ExportMp4 under React StrictMode (dev builds mount, unmount and mount again)', () => {
  it('still shows progress and the finished export, instead of stopping at "Starting…"', async () => {
    // StrictMode reads the status twice when the card opens (nothing exported yet), then the polls follow.
    mocked.exportStatus.mockReset()
      .mockRejectedValueOnce(new Error('Export status 404'))
      .mockRejectedValueOnce(new Error('Export status 404'))
      .mockResolvedValueOnce({ state: 'rendering', step: 'Cutting the video to the edit…' })
      .mockResolvedValue({ state: 'done', step: 'Done', seconds: 110 });
    render(<StrictMode><ExportMp4 engineId="abc123" videoId="v-1" edl={fixtureEdl} styleId="blue" pollMs={60} /></StrictMode>);
    await userEvent.click(screen.getByRole('button', { name: /export mp4/i }));
    expect(await screen.findByText(/Cutting the video/)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /download mp4/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send to google drive/i })).toBeInTheDocument();
  });
});
