import type { UserId } from '@mr/contracts';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { DataProvider } from '../data/DataProvider';
import { MockDataSource } from '../data/MockDataSource';

export function renderWithData(ui: ReactNode, opts: { route?: string; user?: UserId | null; source?: MockDataSource } = {}) {
  const source = opts.source ?? new MockDataSource({ latencyMs: 0 });
  return {
    source,
    ...render(
      <DataProvider source={source} initialUser={opts.user === undefined ? 'aamir' : opts.user}>
        <MemoryRouter initialEntries={[opts.route ?? '/']}>{ui}</MemoryRouter>
      </DataProvider>,
    ),
  };
}
