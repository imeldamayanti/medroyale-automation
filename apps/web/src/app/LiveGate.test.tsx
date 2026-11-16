import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DataSource } from '../data/DataSource';
import { LiveGate } from './LiveGate';

const source = {} as DataSource;

describe('LiveGate', () => {
  it('says it is opening the videos, then shows the app once the data is ready', async () => {
    render(<LiveGate open={async () => source}>{() => <p>The app</p>}</LiveGate>);
    expect(screen.getByText('Opening your videos…')).toBeInTheDocument();
    expect(await screen.findByText('The app')).toBeInTheDocument();
  });

  it('hands the data source to the app', async () => {
    let got: DataSource | null = null;
    render(<LiveGate open={async () => source}>{(s) => { got = s; return <p>The app</p>; }}</LiveGate>);
    await screen.findByText('The app');
    expect(got).toBe(source);
  });

  it('explains that the engine must be running when the data cannot be opened, instead of showing demo data', async () => {
    render(<LiveGate open={async () => { throw new Error('Could not load your videos (502)'); }}>{() => <p>The app</p>}</LiveGate>);
    expect(await screen.findByRole('alert')).toHaveTextContent('The engine is not running');
    expect(screen.getByRole('alert')).toHaveTextContent('pnpm dev');
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load your videos (502)');
    expect(screen.queryByText('The app')).not.toBeInTheDocument();
  });

  it('tries again when asked, and opens the app once the engine is back', async () => {
    const open = vi.fn<() => Promise<DataSource>>().mockRejectedValueOnce(new Error('down')).mockResolvedValue(source);
    render(<LiveGate open={open}>{() => <p>The app</p>}</LiveGate>);
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('The app')).toBeInTheDocument();
    expect(open).toHaveBeenCalledTimes(2);
  });
});
