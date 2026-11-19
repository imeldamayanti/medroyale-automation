import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { MockDataSource } from '../../data/MockDataSource';
import { VideoWizardPage } from '../../pages/VideoWizardPage';
import { renderWithData } from '../../test/render';

const wizard = (
  <Routes>
    <Route path="/videos/:id/:step" element={<VideoWizardPage />} />
  </Routes>
);

describe('HookStep', () => {
  it('blocks a hook that was already posted', async () => {
    renderWithData(wizard, { route: '/videos/DVbn_SPDFzx/hook' });
    const field = await screen.findByLabelText('Your own hook');
    await userEvent.clear(field);
    await userEvent.type(field, 'When in doubt, ask the consultant');
    expect(await screen.findByText(/Already posted/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve hook' })).toBeDisabled();
  });

  it('blocks a hook over 8 words', async () => {
    renderWithData(wizard, { route: '/videos/DVbn_SPDFzx/hook' });
    const field = await screen.findByLabelText('Your own hook');
    await userEvent.clear(field);
    await userEvent.type(field, 'one two three four five six seven eight nine');
    expect(await screen.findByText(/Max 8 words/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Approve hook' })).toBeDisabled();
  });

  it('approving a suggestion moves on to the first frame', async () => {
    renderWithData(wizard, { route: '/videos/DVbn_SPDFzx/hook' });
    await userEvent.click(await screen.findByRole('button', { name: /The F2 kept smiling/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Approve hook' }));
    expect(await screen.findByRole('heading', { name: 'Check the first frame' })).toBeInTheDocument();
  });
});

describe('HookStep for a trial reel (Weekly plan)', () => {
  const input = {
    trial: { weekStart: '2026-11-16', rank: 1, reelId: 'ig1', reelCode: 'ABC', tier: 'Top' as const, why: 'Top. Views 28K.' },
    episode: 'Round of 16: Match 8',
    postAtUk: '2026-11-17T18:00:00.000Z',
    hooks: [{ text: 'Round of 16. No second chances.', reason: 'draft' }],
  };

  it('shows only Hook and Schedule, rewrites with Claude, and approval goes to the schedule', async () => {
    const source = new MockDataSource({ latencyMs: 0 });
    const v = await source.createTrialVideo({ ...input, by: 'imelda' });
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ hooks: [{ text: 'F3 vs F3. One goes home.', reason: 'Rank contrast' }] }), { status: 200 }));
    renderWithData(wizard, { route: `/videos/${v.videoId}/hook`, source });
    expect(await screen.findByText('Why this reel')).toBeInTheDocument();
    expect(screen.queryByText('First frame')).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('What should change? (optional)'), 'open with F3 vs F3');
    await userEvent.click(screen.getByRole('button', { name: 'Rewrite with Claude' }));
    await userEvent.click(await screen.findByRole('button', { name: /F3 vs F3\. One goes home\./ }));
    const body = JSON.parse(String(fetchMock.mock.calls[0]![1]!.body));
    expect(body).toMatchObject({ current: 'Round of 16. No second chances.', instruction: 'open with F3 vs F3' });
    expect(body.context).toContain('Round of 16: Match 8');
    expect(screen.getByLabelText('Your own hook')).toHaveValue('F3 vs F3. One goes home.');
    await userEvent.click(screen.getByRole('button', { name: 'Approve hook' }));
    expect(await screen.findByText(/Post time/)).toBeInTheDocument();
    expect((await source.getVideo(v.videoId))!).toMatchObject({ status: 'schedule_pending', hookText: 'F3 vs F3. One goes home.' });
    fetchMock.mockRestore();
  });
});
