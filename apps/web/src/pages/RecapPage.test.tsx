import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../test/render';
import { RecapPage } from './RecapPage';

describe('RecapPage', () => {
  it('shows the latest week tiles and says so when no reel is posted that week yet', async () => {
    renderWithData(<RecapPage />);
    const posts = await screen.findByTestId('tile-posts');
    expect(posts).toHaveTextContent('4');
    expect(await screen.findByText('No reels posted this week.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('lists only the reels posted in the selected week, sorted by views', async () => {
    renderWithData(<RecapPage />);
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    fireEvent.change(await screen.findByRole('combobox', { name: 'Week' }), { target: { value: '2026-11-02' } });
    const rows = within(await screen.findByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(3); // header + the 4 Nov and 6 Nov reels
    expect(rows[1]).toHaveTextContent('Sandy vs Wood');
    expect(rows[1]).toHaveTextContent('8.5K');
    expect(rows[2]).toHaveTextContent('LED vs Registrar');
    expect(screen.queryByText('104.8K')).not.toBeInTheDocument();
  });
});
