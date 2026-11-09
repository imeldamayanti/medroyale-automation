import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { MockDataSource } from '../../data/MockDataSource';
import { VideoWizardPage } from '../../pages/VideoWizardPage';
import { renderWithData } from '../../test/render';

const wizard = (
  <Routes>
    <Route path="/" element={<p>Board</p>} />
    <Route path="/videos/:id/:step" element={<VideoWizardPage />} />
  </Routes>
);

describe('wizard guards', () => {
  it('double-clicking Approve edit only advances one step', async () => {
    const source = new MockDataSource({ latencyMs: 20 });
    renderWithData(wizard, { route: '/videos/Ddlpm9RoYmX/edit', source });
    const btn = await screen.findByRole('button', { name: 'Approve edit' });
    await userEvent.dblClick(btn);
    await screen.findByRole('heading', { name: 'Schedule the post' });
    expect((await source.getVideo('Ddlpm9RoYmX'))?.status).toBe('schedule_pending');
  });

  it('Approve hook stays disabled until the posted-hook list has loaded', async () => {
    renderWithData(wizard, { route: '/videos/DVbn_SPDFzx/hook', source: new MockDataSource({ latencyMs: 40 }) });
    const btn = await screen.findByRole('button', { name: 'Approve hook' });
    expect(btn).toBeDisabled();
    await waitFor(() => expect(btn).toBeEnabled());
  });

  it('edit step without an EDL shows a waiting state instead of crashing', async () => {
    const source = new MockDataSource({ latencyMs: 0 });
    await source.updateVideo('Ddlpm9RoYmX', { edl: undefined });
    renderWithData(wizard, { route: '/videos/Ddlpm9RoYmX/edit', source });
    expect(await screen.findByText(/AI is starting/)).toBeInTheDocument();
  });
});
