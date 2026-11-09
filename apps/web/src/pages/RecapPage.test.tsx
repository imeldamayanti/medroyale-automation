import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../test/render';
import { RecapPage } from './RecapPage';

describe('RecapPage', () => {
  it('shows the latest week tiles and reels sorted by views', async () => {
    renderWithData(<RecapPage />);
    const posts = await screen.findByTestId('tile-posts');
    expect(posts).toHaveTextContent('4');
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('104.8K');
  });
});
