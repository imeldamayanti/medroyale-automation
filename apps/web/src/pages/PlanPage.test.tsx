import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import type { PlanLoad, PlanSource } from '../data/planApi';
import { PlanSourceProvider } from '../data/planSource';
import { SAMPLE_PLAN_DATA } from '../features/plan/sample';
import type { PlanResult, PlanRow } from '../features/plan/types';
import { PlanPage } from './PlanPage';

function renderPlan(over: { live?: boolean; note?: string | null } = {}) {
  const write = vi.fn(async (rows: PlanRow[]): Promise<PlanResult[]> => rows.map((r) => ({ rank: r.rank, action: 'created', pageId: `page-${r.rank}` })));
  const source: PlanSource = { load: async (): Promise<PlanLoad> => ({ data: SAMPLE_PLAN_DATA, live: over.live ?? true, note: over.note ?? null }), write };
  render(
    <PlanSourceProvider source={source}>
      <MemoryRouter>
        <PlanPage initialWeek="2026-11-16" />
      </MemoryRouter>
    </PlanSourceProvider>,
  );
  return { write };
}

const hookBox = async (rank: number) => (await screen.findByRole('textbox', { name: `Hook for rank ${rank}` })) as HTMLInputElement;

describe('PlanPage', () => {
  it('shows the week, four rows and a passing hook for each', async () => {
    renderPlan();
    expect(await screen.findByText('16 – 22 Nov 2026')).toBeInTheDocument();
    for (const rank of [1, 2, 3, 4]) expect((await hookBox(rank)).value).not.toBe('');
    expect(screen.getAllByText('Passes the rules')).toHaveLength(4);
    expect(screen.getAllByText(/^(Top|Mid|Weak)$/).length).toBeGreaterThanOrEqual(4);
    expect(document.body.textContent).not.toMatch(/Bagus|Sedeng|Kurang/);
    expect(screen.getByRole('button', { name: 'Write to Notion' })).toBeEnabled();
  });

  it('explains each card and column with an info button, so a new reader knows the terms', async () => {
    renderPlan();
    for (const term of ['Median views', 'Median 3 s retention', 'Reels that can be picked', 'Numbers synced', 'Post time', 'Video', 'Numbers', 'Hook', 'Ranks on screen', 'Full reels']) {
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

  it('says it is sample data and blocks writing when Notion is not connected', async () => {
    renderPlan({ live: false, note: 'Notion is not connected. Put NOTION_TOKEN in web-editor/.env and restart the engine.' });
    expect(await screen.findByText(/Put NOTION_TOKEN/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write to Notion' })).toBeDisabled();
  });

  it('explains what is wrong with a hook and blocks writing until it is fixed', async () => {
    renderPlan();
    fireEvent.change(await hookBox(1), { target: { value: 'Who wins this one?' } });
    expect(await screen.findByText(/A question loses/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write to Notion' })).toBeDisabled();
    fireEvent.change(await hookBox(1), { target: { value: 'Nobody backs down here.' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Write to Notion' })).toBeEnabled());
  });

  it('leads with the rank contrast once the grades on screen are typed in', async () => {
    renderPlan();
    fireEvent.change(await screen.findByRole('textbox', { name: 'Ranks on screen for rank 1' }), { target: { value: 'F3 vs F3' } });
    await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Hook for rank 1' }).value).toMatch(/^F3 vs F3\. /));
  });

  it('offers another draft', async () => {
    renderPlan();
    const before = (await hookBox(2)).value;
    fireEvent.click(await screen.findByRole('button', { name: 'Another hook for rank 2' }));
    await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Hook for rank 2' }).value).not.toBe(before));
  });

  it('swaps the video for another eligible reel and drafts a new hook', async () => {
    renderPlan();
    const select = (await screen.findByRole('combobox', { name: 'Video for rank 1' })) as HTMLSelectElement;
    const before = select.value;
    const other = [...select.options].map((o) => o.value).find((v) => v !== before)!;
    fireEvent.change(select, { target: { value: other } });
    await waitFor(() => expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'Video for rank 1' }).value).toBe(other));
    expect((await hookBox(1)).value).not.toBe('');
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

  it('jumps to the week of any date you pick', async () => {
    renderPlan();
    const date = (await screen.findByLabelText('Go to date')) as HTMLInputElement;
    expect(date.value).toBe('2026-11-16');
    fireEvent.change(date, { target: { value: '2026-08-05' } }); // a Wednesday
    expect(await screen.findByText('3 – 9 Aug 2026')).toBeInTheDocument();
    expect((screen.getByLabelText('Go to date') as HTMLInputElement).value).toBe('2026-08-03');
  });

  it('judges each week against the reels posted before it, so the medians change with the date', async () => {
    renderPlan();
    const card = async () => (await screen.findByTestId('tile-median-views')).textContent;
    const now = await card();
    expect(now).toMatch(/reels posted before this week/);
    fireEvent.change(screen.getByLabelText('Go to date'), { target: { value: '2026-05-01' } });
    await waitFor(async () => expect(await card()).not.toBe(now));
  });

  it('moves between weeks', async () => {
    renderPlan();
    fireEvent.click(await screen.findByRole('button', { name: 'Next week' }));
    expect(await screen.findByText('23 – 29 Nov 2026')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    expect(await screen.findByText('9 – 15 Nov 2026')).toBeInTheDocument();
  });

  it('asks first, then writes the four rows as Change and shows what Notion did', async () => {
    const { write } = renderPlan();
    fireEvent.click(await screen.findByRole('button', { name: 'Write to Notion' }));
    expect(await screen.findByText(/This writes 4 rows/)).toBeInTheDocument();
    expect(write).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Write 4 rows' }));
    await waitFor(() => expect(write).toHaveBeenCalledTimes(1));
    const rows = write.mock.calls[0]![0];
    expect(rows).toHaveLength(4);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3, 4]);
    for (const r of rows) {
      expect(r).toMatchObject({ type: 'Full', weekStart: '2026-11-16', rebuildActions: ['New hook'] });
      expect(r.hookChoices.startsWith(`not tested, new (chosen) | ${r.hook}`)).toBe(true);
      expect(r.post).toMatch(/^2026-11-(17|19|21|22)T18:00:00/);
    }
    const results = await screen.findByRole('table', { name: 'Notion result' });
    expect(within(results).getAllByText('Created')).toHaveLength(4);
  });

  it('shows the engine message when the write fails and does not claim success', async () => {
    const { write } = renderPlan();
    write.mockRejectedValueOnce(new Error('Notion 401: API token is invalid.'));
    fireEvent.click(await screen.findByRole('button', { name: 'Write to Notion' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Write 4 rows' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Notion 401: API token is invalid.');
    expect(screen.queryByRole('table', { name: 'Notion result' })).not.toBeInTheDocument();
  });

  it('lets the user back out of the confirmation', async () => {
    const { write } = renderPlan();
    fireEvent.click(await screen.findByRole('button', { name: 'Write to Notion' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText(/This writes 4 rows/)).not.toBeInTheDocument();
    expect(write).not.toHaveBeenCalled();
  });
});
