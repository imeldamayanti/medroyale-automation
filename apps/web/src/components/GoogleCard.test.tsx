import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GoogleCard, type GoogleStatus } from './GoogleCard';

const show = async (status: GoogleStatus | Error) => {
  render(<GoogleCard load={async () => { if (status instanceof Error) throw status; return status; }} pollMs={0} />);
};
const sync = { enabled: true, pending: 0, lastError: null, lastSyncedAt: '2026-11-16T07:30:00.000Z' };

describe('GoogleCard', () => {
  it('says videos are only on this Mac when Google is not set up', async () => {
    await show({ configured: false, connected: false });
    expect(await screen.findByText('Saved on this Mac only')).toBeInTheDocument();
  });

  it('offers a Connect button that opens the login in a new tab when Google is set up but not connected', async () => {
    await show({ configured: true, connected: false });
    const link = await screen.findByRole('link', { name: 'Connect Google' });
    expect(link).toHaveAttribute('href', '/api/google/login');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('shows who is connected and that everything is copied, with the last copy time in UK time', async () => {
    await show({ configured: true, connected: true, email: 'editor@medroyale.co.uk', sheetLinked: true, folderLinked: true, sync });
    expect(await screen.findByText('Connected to Google')).toBeInTheDocument();
    expect(screen.getByText('editor@medroyale.co.uk')).toBeInTheDocument();
    expect(screen.getByText(/All videos are copied to the Sheet and Drive/)).toHaveTextContent('07:30 UK');
  });

  it('says how many videos are waiting to be copied', async () => {
    await show({ configured: true, connected: true, email: 'a@b.c', sheetLinked: true, folderLinked: true, sync: { ...sync, pending: 2 } });
    expect(await screen.findByText(/Copying 2 videos to Google/)).toBeInTheDocument();
  });

  it('shows a failed copy with its reason and says it will retry', async () => {
    await show({ configured: true, connected: true, email: 'a@b.c', sheetLinked: true, folderLinked: true, sync: { ...sync, pending: 1, lastError: 'Google 503: backend error' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Google 503: backend error');
    expect(screen.getByRole('alert')).toHaveTextContent('retry');
  });

  it('shows the progress of a raw video going up to Drive, and a failed upload', async () => {
    await show({
      configured: true, connected: true, email: 'a@b.c', sheetLinked: true, folderLinked: true, sync,
      uploads: [{ videoId: 'v-1', state: 'uploading', sentBytes: 250, totalBytes: 1000 }, { videoId: 'v-2', state: 'failed', sentBytes: 0, totalBytes: 1000, error: 'network down' }, { videoId: 'v-3', state: 'done', sentBytes: 5, totalBytes: 5 }],
    });
    expect(await screen.findByText(/v-1/)).toHaveTextContent('25%');
    expect(screen.getByText(/v-2/)).toHaveTextContent('network down');
    expect(screen.queryByText(/v-3/)).not.toBeInTheDocument();
  });

  it('says "edited video" for an exported reel going up to Drive, and when it failed', async () => {
    await show({
      configured: true, connected: true, email: 'a@b.c', sheetLinked: true, folderLinked: true, sync,
      uploads: [{ videoId: 'v-1', kind: 'edited', state: 'uploading', sentBytes: 50, totalBytes: 100 }, { videoId: 'v-2', kind: 'edited', state: 'failed', sentBytes: 0, totalBytes: 100, error: 'offline' }],
    });
    expect(await screen.findByText(/Uploading edited video v-1/)).toHaveTextContent('50%');
    expect(screen.getByText(/Edited video v-2 did not reach Drive/)).toHaveTextContent('offline');
  });

  it('asks for the Sheet and folder links when they are missing from .env', async () => {
    await show({ configured: true, connected: true, email: 'a@b.c', sheetLinked: false, folderLinked: true, sync });
    expect(await screen.findByText(/GOOGLE_SHEET_URL/)).toBeInTheDocument();
  });

  it('shows nothing when the status cannot be read', async () => {
    await show(new Error('engine down'));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText(/Google/)).not.toBeInTheDocument();
  });
});
