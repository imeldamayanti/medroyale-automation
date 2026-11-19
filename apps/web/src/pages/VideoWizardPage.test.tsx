import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../test/render';
import { VideoWizardPage } from './VideoWizardPage';

describe('VideoWizardPage', () => {
  it('redirects a step the video has not reached to its current step', async () => {
    renderWithData(
      <Routes>
        <Route path="/videos/:id/:step" element={<VideoWizardPage />} />
      </Routes>,
      { route: '/videos/DVbn_SPDFzx/schedule' },
    );
    expect(await screen.findByRole('heading', { name: 'Pick the hook' })).toBeInTheDocument();
  });

  it('shows not found for an unknown video', async () => {
    renderWithData(
      <Routes>
        <Route path="/videos/:id/:step" element={<VideoWizardPage />} />
      </Routes>,
      { route: '/videos/nope/hook' },
    );
    expect(await screen.findByText(/Video not found/)).toBeInTheDocument();
  });
});
