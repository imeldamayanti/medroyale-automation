import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MockDataSource } from '../data/MockDataSource';
import { renderWithData } from '../test/render';
import { CalendarPage } from './CalendarPage';

describe('CalendarPage', () => {
  it('says loading (not "nothing scheduled") until data arrives, then lists scheduled posts', async () => {
    renderWithData(<CalendarPage />, { source: new MockDataSource({ latencyMs: 30 }) });
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByText('Nothing scheduled yet.')).not.toBeInTheDocument();
    // The hook shows on the timeline bar and in the "This week" table.
    expect((await screen.findAllByText('The final. F1 vs F3 for £100.')).length).toBeGreaterThan(0);
  });
});
