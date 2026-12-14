import { fireEvent, screen, waitFor, within } from '@testing-library/react';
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

const input = {
  trial: { weekStart: '2026-11-16', rank: 1, reelId: 'ig1', reelCode: 'ABC123', tier: 'Top' as const, why: 'Top. Views 28K.' },
  episode: 'Round of 16: Match 8',
  postAtUk: '2026-11-17T18:00:00.000Z',
  hooks: [{ text: 'Round of 16. No second chances.', reason: 'draft' }],
};

/** The engine: no export yet, and it accepts the trial render. Returns the bodies it was asked to render. */
function fakeEngine() {
  const renders: Record<string, unknown>[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
    if (String(url).endsWith('/export-trial')) {
      renders.push(JSON.parse(String(init?.body)));
      return new Response('{"queued":true}', { status: 202 });
    }
    return new Response('{}', { status: 404 });
  });
  return renders;
}

afterEach(() => vi.restoreAllMocks());

describe('ScheduleStep for a trial reel', () => {
  it('lets the hook text be changed, saves it, and renders the reel with the new text and box', async () => {
    const renders = fakeEngine();
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createTrialVideo({ ...input, by: 'imelda' });
    await source.approve(v.videoId, 'imelda', 'hook_pending');
    renderWithData(wizard, { route: `/videos/${v.videoId}/schedule`, source });

    const field = await screen.findByLabelText('Hook text');
    expect(field).toHaveValue('Round of 16. No second chances.');
    await userEvent.clear(field);
    await userEvent.type(field, 'F3 vs F3. One goes home.');
    await userEvent.click(screen.getByRole('button', { name: /render mp4/i }));

    await waitFor(() => expect(renders).toHaveLength(1));
    expect(renders[0]).toMatchObject({ reelCode: 'ABC123', hookText: 'F3 vs F3. One goes home.', rank: 1, hookTop: 11, hookHeight: 15, hookSize: 7 });
    expect((await source.getVideo(v.videoId))!).toMatchObject({ hookText: 'F3 vs F3. One goes home.', hookSource: 'manual' });
  });

  it('draws the small picture with the same colour, box and size the engine will render', async () => {
    fakeEngine();
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createTrialVideo({ ...input, trial: { ...input.trial, rank: 3 }, by: 'imelda' });
    await source.approve(v.videoId, 'imelda', 'hook_pending');
    renderWithData(wizard, { route: `/videos/${v.videoId}/schedule`, source });

    const box = async () => (await within(await screen.findByTestId('trial-hook-preview')).findByText('Round of 16. No second chances.')) as HTMLElement;
    // Rank 3 = third colour of the Blue palette (#FFD60A), the same index trialEdl gives the render.
    expect((await box()).style.background).toBe('rgb(255, 214, 10)');
    // (The text size is in cqw, which jsdom drops; trialEdl carrying the size is covered in the engine's export test.)
    const edges = async () => { const s = (await box()).style; return [s.top, s.height]; };
    expect(await edges()).toEqual(['11%', '15%']);
    fireEvent.change(screen.getByLabelText(/Text size/), { target: { value: '8.5' } });
    fireEvent.change(screen.getByLabelText(/Box starts at/), { target: { value: '14' } });
    fireEvent.change(screen.getByLabelText(/Box is/), { target: { value: '18' } });
    expect(await edges()).toEqual(['14%', '18%']);
  });

  it('fills the caption from the reel on Instagram and copies it', async () => {
    fakeEngine();
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createTrialVideo({ ...input, by: 'imelda' });
    await source.approve(v.videoId, 'imelda', 'hook_pending');
    const real = await source.listReels();
    vi.spyOn(source, 'listReels').mockResolvedValue([{ ...real[0]!, igMediaId: 'ig1', caption: 'Round of 16: Match 8\nThe first round of 16 is over!' }]);
    const user = userEvent.setup();
    renderWithData(wizard, { route: `/videos/${v.videoId}/schedule`, source });

    await waitFor(() => expect(screen.getByLabelText('Caption')).toHaveValue('Round of 16: Match 8\nThe first round of 16 is over!'));
    await user.click(screen.getByRole('button', { name: 'Copy caption' }));
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe('Round of 16: Match 8\nThe first round of 16 is over!');
  });

  it('starts the final render of an uploaded video when its schedule is approved (plan step 7)', async () => {
    const exports: { url: string; body: Record<string, unknown> }[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      if (init?.method === 'POST' && String(url).endsWith('/export')) {
        exports.push({ url: String(url), body: JSON.parse(String(init.body)) });
        return new Response('{"queued":true}', { status: 202 });
      }
      return new Response('{}', { status: 404 });
    });
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createVideo({ episode: 'Dr A vs Dr B', styleId: 'black', by: 'imelda' });
    await source.updateVideo(v.videoId, { engineId: 'eng1', hookText: 'Two doctors. Eight questions.' });
    for (const s of ['hook_pending', 'first_frame_pending', 'editing'] as const) await source.approve(v.videoId, 'imelda', s);
    renderWithData(wizard, { route: `/videos/${v.videoId}/schedule`, source });

    await userEvent.click(await screen.findByRole('button', { name: /approve schedule/i }));
    await waitFor(() => expect(exports).toHaveLength(1));
    const saved = (await source.getVideo(v.videoId))!;
    expect(saved.status).toBe('scheduled');
    expect(exports[0]!.url).toBe('/api/videos/eng1/export');
    expect(exports[0]!.body).toEqual({ edl: saved.edl, styleId: 'black' });
  });

  it('does not render a hook over 8 words', async () => {
    const renders = fakeEngine();
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createTrialVideo({ ...input, by: 'imelda' });
    await source.approve(v.videoId, 'imelda', 'hook_pending');
    renderWithData(wizard, { route: `/videos/${v.videoId}/schedule`, source });

    const field = await screen.findByLabelText('Hook text');
    await userEvent.clear(field);
    await userEvent.type(field, 'one two three four five six seven eight nine');
    expect(await screen.findByText(/Max 8 words/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /render mp4/i }));
    expect(await screen.findAllByText(/Max 8 words/)).not.toHaveLength(0);
    expect(renders).toHaveLength(0);
  });
});
