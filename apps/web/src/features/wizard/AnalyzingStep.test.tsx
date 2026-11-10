import { fixtureAnalysis } from '@mr/contracts';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MockDataSource } from '../../data/MockDataSource';
import { VideoWizardPage } from '../../pages/VideoWizardPage';
import { renderWithData } from '../../test/render';

const wizard = (
  <Routes>
    <Route path="/videos/:id/:step" element={<VideoWizardPage />} />
  </Routes>
);

afterEach(() => vi.unstubAllGlobals());

describe('AnalyzingStep', () => {
  it('shows the engine progress, then moves to the hook step with the AI hooks', async () => {
    const statuses = [
      { state: 'thinking', step: 'Claude is reading the transcript' },
      { state: 'done', step: 'Done', analysis: fixtureAnalysis, transcript: [{ start: 6, end: 8, text: 'A hemicolangitis.' }] },
    ];
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(statuses.shift() ?? statuses[0]), { status: 200 })));
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createVideo({ episode: 'Dr Sandy vs Dr Ben', styleId: 'black', by: 'imelda', src: '/media/abc', engineId: 'abc' });
    renderWithData(wizard, { route: `/videos/${v.videoId}/hook`, source });
    expect(await screen.findByText(/Claude is reading the transcript/)).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Pick the hook' }, { timeout: 4000 })).toBeInTheDocument();
    expect(await screen.findByText('Two F3s. One forgot their antibiotics.')).toBeInTheDocument();
    expect(screen.getByText(/What the AI understood/)).toBeInTheDocument();
    expect(screen.getByText(fixtureAnalysis.contextSummary)).toBeInTheDocument();
    expect(screen.getByText(/A hemicolangitis\./)).toBeInTheDocument();
  });

  it('shows the error and lets you continue by hand when the engine fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ state: 'failed', step: 'Failed', error: 'whisper-cli exited 1' }), { status: 200 })));
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createVideo({ episode: 'Dr A vs Dr B', styleId: 'blue', by: 'imelda', src: '/media/abc', engineId: 'abc' });
    renderWithData(wizard, { route: `/videos/${v.videoId}/upload`, source });
    expect(await screen.findByText(/whisper-cli exited 1/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue by hand' })).toBeInTheDocument();
  });
});

describe('AnalyzingStep retry', () => {
  it('starts the AI again after a failure', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) =>
      init?.method === 'POST'
        ? new Response(JSON.stringify({ queued: true }), { status: 202 })
        : new Response(JSON.stringify({ state: 'failed', step: 'Failed', error: 'The engine restarted' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createVideo({ episode: 'Dr A vs Dr B', styleId: 'blue', by: 'imelda', src: '/media/abc', engineId: 'abc' });
    renderWithData(wizard, { route: `/videos/${v.videoId}/upload`, source });
    await userEvent.click(await screen.findByRole('button', { name: 'Try the AI again' }));
    await waitFor(() => expect(fetchMock.mock.calls.some(([u, i]) => String(u) === '/api/videos/abc/analyze' && i?.method === 'POST')).toBe(true));
  });
});
