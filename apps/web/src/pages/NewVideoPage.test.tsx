import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { MockDataSource } from '../data/MockDataSource';
import { renderWithData } from '../test/render';
import { NewVideoPage } from './NewVideoPage';

// jsdom has no URL.createObjectURL; the browser does.
Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:raw-1') });

describe('NewVideoPage', () => {
  it('keeps the dropped file as the video source and reads the players from the episode', async () => {
    const source = new MockDataSource({ latencyMs: 0 });
    renderWithData(
      <Routes>
        <Route path="/videos/new" element={<NewVideoPage />} />
        <Route path="/videos/:id/:step" element={<p>wizard</p>} />
      </Routes>,
      { route: '/videos/new', source },
    );
    await userEvent.upload(screen.getByLabelText('Raw full game'), new File(['x'], 'raw.mp4', { type: 'video/mp4' }));
    await userEvent.type(screen.getByLabelText('Episode / players'), 'Dr Ash vs Dr Murshid');
    await userEvent.click(screen.getByRole('button', { name: /Start/ }));
    await screen.findByText('wizard', undefined, { timeout: 3000 });
    const v = (await source.listVideos()).find((x) => x.episode === 'Dr Ash vs Dr Murshid')!;
    expect(v.src).toBe('blob:raw-1');
    expect(v.edl?.players).toMatchObject({ left: 'Dr Ash', right: 'Dr Murshid' });
    expect(v.edl?.captions).toEqual([]);
  });
});
