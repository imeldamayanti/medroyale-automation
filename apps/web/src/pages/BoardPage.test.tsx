import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithData } from '../test/render';
import { BoardPage } from './BoardPage';

describe('BoardPage', () => {
  it('shows 5 status columns and puts the hook-pending video under Needs hook', async () => {
    renderWithData(<BoardPage />);
    for (const name of ['Needs hook', 'Needs approval', 'Editing', 'Scheduled', 'Posted']) {
      expect(await screen.findByRole('heading', { name })).toBeInTheDocument();
    }
    const col = screen.getByRole('region', { name: 'Needs hook' });
    expect(await within(col).findByText(/SHO vs Registrar/)).toBeInTheDocument();
  });
});
