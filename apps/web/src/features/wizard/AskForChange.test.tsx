import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AskForChange } from './AskForChange';

const type = async (text: string) => {
  await userEvent.type(screen.getByRole('textbox', { name: 'Ask for a change' }), text);
  await userEvent.click(screen.getByRole('button', { name: /send/i }));
};

describe('AskForChange', () => {
  it('does nothing until something is typed', () => {
    render(<AskForChange onAsk={vi.fn()} />);
    expect(screen.getByRole('button', { name: /send/i })).toBeDisabled();
  });

  it('shows the request as sent and working while Claude answers, and blocks a second request', async () => {
    let finish!: (v: { note: string }) => void;
    const onAsk = vi.fn(() => new Promise<{ note: string }>((r) => (finish = r)));
    render(<AskForChange onAsk={onAsk} />);
    await type('start at 10 s');
    expect(onAsk).toHaveBeenCalledWith('start at 10 s');
    expect(await screen.findByText('Working…')).toBeInTheDocument();
    expect(screen.getByText(/start at 10 s/)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Ask for a change' })).toBeDisabled();
    finish({ note: 'Start moved to 10 s' });
    expect(await screen.findByText('Done')).toBeInTheDocument();
    expect(screen.getByText('Start moved to 10 s')).toBeInTheDocument();
    expect(screen.queryByText('Working…')).not.toBeInTheDocument();
  });

  it('clears the box once the request is sent', async () => {
    render(<AskForChange onAsk={async () => ({ note: 'ok' })} />);
    await type('make the hook shorter');
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Ask for a change' })).toHaveValue(''));
  });

  it('shows a failed request with the reason, and lets the editor try it again', async () => {
    const onAsk = vi.fn().mockRejectedValueOnce(new Error('Claude is out of usage right now')).mockResolvedValueOnce({ note: 'Done it' });
    render(<AskForChange onAsk={onAsk} />);
    await type('start at 10 s');
    expect(await screen.findByText('Failed')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Claude is out of usage right now');
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onAsk).toHaveBeenCalledTimes(2);
    expect(onAsk).toHaveBeenLastCalledWith('start at 10 s');
    expect(await screen.findByText('Done')).toBeInTheDocument();
    expect(screen.queryByText('Failed')).not.toBeInTheDocument();
  });
});
