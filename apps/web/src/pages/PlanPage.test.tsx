import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { DataProvider } from '../data/DataProvider';
import { MockDataSource } from '../data/MockDataSource';
import { describe, expect, it, vi } from 'vitest';
import type { PlanLoad, PlanSource } from '../data/planApi';
import { PlanSourceProvider } from '../data/planSource';
import { SAMPLE_PLAN_DATA } from '../features/plan/sample';
import { PlanPage } from './PlanPage';

function renderPlan(over: { live?: boolean; note?: string | null; now?: Date } = {}) {
  const source: PlanSource = { load: async (): Promise<PlanLoad> => ({ data: SAMPLE_PLAN_DATA, live: over.live ?? true, note: over.note ?? null }), write: vi.fn() };
  const data = new MockDataSource({ latencyMs: 0 });
  render(
    <DataProvider source={data} initialUser="imelda">
      <PlanSourceProvider source={source}>
        <MemoryRouter initialEntries={['/plan']}>
          <Routes>
            <Route path="/plan" element={<PlanPage initialWeek="2026-11-16" now={over.now} />} />
            <Route path="/videos/:id/:step" element={<p>Editor open</p>} />
          </Routes>
        </MemoryRouter>
      </PlanSourceProvider>
    </DataProvider>,
  );
  return { data };
}

const hookButton = (rank: number) => screen.findByRole('button', { name: `Edit hook for rank ${rank}` });
const rowOf = (rank: number) => screen.findByRole('row', { name: new RegExp(`^Rank ${rank}, `) });
function renderPlanWith(data: MockDataSource) {
  const source: PlanSource = { load: async (): Promise<PlanLoad> => ({ data: SAMPLE_PLAN_DATA, live: true, note: null }), write: vi.fn() };
  render(
    <DataProvider source={data} initialUser="imelda">
      <PlanSourceProvider source={source}>
        <MemoryRouter><PlanPage initialWeek="2026-11-16" /></MemoryRouter>
      </PlanSourceProvider>
    </DataProvider>,
  );
  return data;
}
const trials = async (data: MockDataSource) => (await data.listVideos()).filter((v) => v.trial);

describe('PlanPage', () => {
  it('shows the week, four rows and a passing hook for each', async () => {
    renderPlan();
    expect(await screen.findByText('16 – 22 Nov 2026')).toBeInTheDocument();
    // The hook text is not a column: each draft row has a hook that passes the rules (Approve is on) and an Edit hook button.
    for (const rank of [1, 2, 3, 4]) {
      expect(await hookButton(rank)).toBeEnabled();
      expect(screen.getByRole('button', { name: `Approve rank ${rank}` })).toBeEnabled();
    }
    expect(screen.queryByText('Passes the rules')).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: /^Hook/ })).not.toBeInTheDocument();
    expect(screen.getAllByText(/^(Top|Mid|Weak)$/).length).toBeGreaterThanOrEqual(4);
    expect(document.body.textContent).not.toMatch(/Bagus|Sedeng|Kurang/);
    expect(screen.queryByRole('button', { name: 'Write to Notion' })).not.toBeInTheDocument();
    for (const rank of [1, 2, 3, 4]) expect(screen.getByRole('button', { name: `Approve rank ${rank}` })).toBeEnabled();
    expect(screen.getAllByText('Draft')).toHaveLength(4);
  });

  it('explains each card and column with an info button, so a new reader knows the terms', async () => {
    renderPlan();
    for (const term of ['Median views', 'Median 3 s retention', 'Reels that can be picked', 'Numbers synced', 'Post time', 'Video', 'Numbers', 'Status', 'Full reels']) {
      expect(await screen.findByRole('button', { name: `What is ${term}?` }), term).toBeInTheDocument();
    }
    expect(screen.getAllByRole('button', { name: /^What is (Top|Mid|Weak)\?$/ }).length).toBe(4);
    const median = screen.getByRole('button', { name: 'What is Median views?' });
    expect(median).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(median);
    expect(median).toHaveAttribute('aria-expanded', 'true');
    const tip = document.getElementById(median.getAttribute('aria-describedby')!)!;
    expect(tip).toHaveAttribute('role', 'tooltip');
    expect(tip.textContent).toMatch(/middle number of views/i);
  });

  it('says it is sample data when Notion is not connected', async () => {
    renderPlan({ live: false, note: 'Notion is not connected. Put NOTION_TOKEN in web-editor/.env and restart the engine.' });
    expect(await screen.findByText(/Put NOTION_TOKEN/)).toBeInTheDocument();
  });

  it('approves a row: it becomes a trial reel on the Board and the row locks', async () => {
    const { data } = renderPlan();
    fireEvent.click(await screen.findByRole('button', { name: 'Approve rank 1' }));
    const row = await rowOf(1);
    await waitFor(() => expect(row).toHaveAccessibleName('Rank 1, Approved'));
    expect(within(row).getByText('Locked')).toBeInTheDocument();
    expect(within(row).queryByRole('button', { name: /Generate another video/ })).not.toBeInTheDocument();
    const [v] = await trials(data);
    expect(v).toMatchObject({ status: 'schedule_pending', trial: { weekStart: '2026-11-16', rank: 1 } });
    expect(v!.postAtUk).toMatch(/^2026-11-17T18:00:00/);
    expect(screen.getByText('1 of 4 approved')).toBeInTheDocument();
  });

  it('unlocks an approved row back to a draft', async () => {
    renderPlan();
    fireEvent.click(await screen.findByRole('button', { name: 'Approve rank 2' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Unlock rank 2' }));
    await waitFor(async () => expect(await rowOf(2)).toHaveAccessibleName('Rank 2, Draft'));
  });

  it('opens the video when a locked row is clicked anywhere, but not when its own buttons are used', async () => {
    renderPlan();
    fireEvent.click(await screen.findByRole('button', { name: 'Approve rank 1' }));
    const row = await rowOf(1);
    await waitFor(() => expect(row).toHaveAccessibleName('Rank 1, Approved'));
    // The title is a real link to the video, so the row is reachable by keyboard too.
    expect(within(row).getAllByRole('link').some((a) => a.getAttribute('href')?.startsWith('/videos/'))).toBe(true);
    // Unlock is a button inside the row: it unlocks and stays on the page.
    fireEvent.click(within(row).getByRole('button', { name: 'Unlock rank 1' }));
    await waitFor(() => expect(row).toHaveAccessibleName('Rank 1, Draft'));
    expect(screen.queryByText('Editor open')).not.toBeInTheDocument();
    // A draft row that was never saved has no video yet, so clicking it does nothing.
    fireEvent.click(within(await rowOf(2)).getAllByRole('cell')[1]!);
    expect(screen.queryByText('Editor open')).not.toBeInTheDocument();
    // Approve rank 1 again, then click a plain cell of the locked row: it opens the video.
    fireEvent.click(screen.getByRole('button', { name: 'Approve rank 1' }));
    await waitFor(() => expect(row).toHaveAccessibleName('Rank 1, Approved'));
    fireEvent.click(within(row).getAllByRole('cell')[1]!);
    expect(await screen.findByText('Editor open')).toBeInTheDocument();
  });

  it('adds an extra video picked by the analysis, posted today at 18:30 UK, and approves it like any other row', async () => {
    const { data } = renderPlan({ now: new Date('2026-11-19T14:00:00Z') });
    expect(await screen.findByText('0 of 4 approved')).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Add a video' }));
    const row = await rowOf(5);
    expect(row).toHaveAccessibleName('Rank 5, Draft');
    expect(within(row).getByText('Thu 19 Nov')).toBeInTheDocument();
    expect(within(row).getByText(/18:30 UK/)).toBeInTheDocument();
    expect(screen.getByText('0 of 5 approved')).toBeInTheDocument();
    fireEvent.click(within(row).getByRole('button', { name: 'Approve rank 5' }));
    await waitFor(() => expect(row).toHaveAccessibleName('Rank 5, Approved'));
    const extra = (await trials(data)).find((v) => v.trial!.rank === 5)!;
    expect(extra).toMatchObject({ status: 'schedule_pending', trial: { weekStart: '2026-11-16', rank: 5 } });
    expect(extra.postAtUk).toBe('2026-11-19T18:30:00.000Z');
  });

  it('generates the extra video again with the next best reel, and lets more be added', async () => {
    renderPlan({ now: new Date('2026-11-19T14:00:00Z') });
    fireEvent.click(await screen.findByRole('button', { name: 'Add a video' }));
    const row = await rowOf(5);
    const title = () => row.querySelector('.plan-title')!.textContent;
    const first = title();
    fireEvent.click(within(row).getByRole('button', { name: 'Generate another video for rank 5' }));
    await waitFor(() => expect(title()).not.toBe(first));
    fireEvent.click(screen.getByRole('button', { name: 'Add a video' }));
    expect(await rowOf(6)).toHaveAccessibleName('Rank 6, Draft');
    // The second extra is a different reel from the first.
    expect((await rowOf(6)).querySelector('.plan-title')!.textContent).not.toBe(title());
  });

  it('opens the hook in the editor, saving the row as a trial reel first', async () => {
    const { data } = renderPlan();
    fireEvent.click(await hookButton(3));
    expect(await screen.findByText('Editor open')).toBeInTheDocument();
    expect((await trials(data))[0]).toMatchObject({ status: 'hook_pending', trial: { rank: 3 } });
  });

  it('generates another video for a draft row: the system picks the next reel that passes the rules', async () => {
    renderPlan();
    const row = await rowOf(1);
    const code = () => within(row).getAllByRole('link').map((l) => l.textContent).join(',');
    const before = code();
    fireEvent.click(within(row).getByRole('button', { name: 'Generate another video for rank 1' }));
    await waitFor(() => expect(code()).not.toBe(before));
    expect(screen.queryByRole('combobox', { name: 'Video for rank 1' })).not.toBeInTheDocument();
  });

  it('swaps the reel of a saved draft too, and keeps it saved', async () => {
    const { data } = renderPlan();
    fireEvent.click(await hookButton(1));
    await screen.findByText('Editor open');
    const [saved] = await trials(data);
    // Back to the plan with the saved draft: swapping changes the stored trial.
    cleanup();
    const again = renderPlanWith(data);
    fireEvent.click(await screen.findByRole('button', { name: 'Generate another video for rank 1' }));
    await waitFor(async () => expect((await again.listVideos()).find((v) => v.videoId === saved!.videoId)!.trial!.reelId).not.toBe(saved!.trial!.reelId));
  });

  it('shows a picture of each reel in the first column, and says so when there is none', async () => {
    renderPlan();
    const imgs = await screen.findAllByRole('img', { name: /^Frame from reel / });
    expect(imgs).toHaveLength(4);
    expect(imgs[0]!.getAttribute('src')).toMatch(/^\/api\/thumb\/\d+\?code=[\w-]+$/);
    const headers = within(screen.getByRole('table', { name: 'Plan for the week' })).getAllByRole('columnheader');
    expect(headers[0]).toHaveTextContent('Preview');
    fireEvent.error(imgs[0]!);
    expect(await screen.findAllByText('No preview')).toHaveLength(1);
    expect(screen.getAllByRole('img', { name: /^Frame from reel / })).toHaveLength(3);
  });

  it('shows only this week: no week tabs, no week navigation', async () => {
    renderPlan();
    expect(await screen.findByText('16 – 22 Nov 2026')).toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /week$/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Go to date')).not.toBeInTheDocument();
    expect(await screen.findByTestId('tile-median-views')).toHaveTextContent(/reels posted before this week/);
  });
});
