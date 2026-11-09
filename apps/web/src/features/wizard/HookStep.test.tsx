import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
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
