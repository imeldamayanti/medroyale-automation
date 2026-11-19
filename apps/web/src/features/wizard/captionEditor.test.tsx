import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { MockDataSource } from '../../data/MockDataSource';
import { VideoWizardPage } from '../../pages/VideoWizardPage';
import { renderWithData } from '../../test/render';

const wizard = (
  <Routes>
    <Route path="/videos/:id/:step" element={<VideoWizardPage />} />
  </Routes>
);

async function openEdit() {
  const source = new MockDataSource({ latencyMs: 0 });
  renderWithData(wizard, { route: '/videos/Ddlpm9RoYmX/edit', source });
  await screen.findByRole('heading', { name: 'AI edit' });
  return source;
}

describe('caption editor', () => {
  it('fixes a mis-heard medical term in a caption and its answer, and saves it on approve', async () => {
    const source = await openEdit();
    const text = screen.getByLabelText('Caption 2 text');
    await userEvent.clear(text);
    await userEvent.type(text, 'It is O negative!');
    const answer = screen.getByLabelText('Caption 2 answer');
    await userEvent.clear(answer);
    await userEvent.type(answer, 'O negative');
    await userEvent.click(screen.getByRole('button', { name: 'Approve edit' }));
    await screen.findByRole('heading', { name: 'Schedule the post' });
    const c = (await source.getVideo('Ddlpm9RoYmX'))!.edl!.captions[1]!;
    expect(c.text).toBe('It is O negative!');
    expect(c.answer?.text).toBe('O negative');
  });

  it('adds, removes and marks captions as answers', async () => {
    await openEdit();
    expect(screen.queryByLabelText('Caption 4 text')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: '+ Add caption' }));
    expect(screen.getByLabelText('Caption 4 text')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove caption 4' }));
    expect(screen.queryByLabelText('Caption 4 text')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Make caption 3 an answer' }));
    expect(screen.getByLabelText('Caption 3 answer')).toHaveValue('No way. Next question.');
  });

  it('edits and adds numbered questions', async () => {
    const source = await openEdit();
    const q = screen.getByLabelText('Question 1 text');
    await userEvent.clear(q);
    await userEvent.type(q, 'Which blood group is the universal red cell donor?');
    await userEvent.click(screen.getByRole('button', { name: '+ Add question' }));
    expect(screen.getByLabelText('Question 2 text')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Approve edit' }));
    await screen.findByRole('heading', { name: 'Schedule the post' });
    const qs = (await source.getVideo('Ddlpm9RoYmX'))!.edl!.questions;
    expect(qs).toHaveLength(2);
    expect(qs[1]!.number).toBe(2);
  });
});

describe('AI corrections list', () => {
  it('lists every medical term the AI changed so a human can check it', async () => {
    const source = new MockDataSource({ latencyMs: 0 });
    await source.updateVideo('Ddlpm9RoYmX', { corrections: [{ heard: 'attention pneumophorex', fixed: 'tension pneumothorax', at: 38 }] });
    renderWithData(wizard, { route: '/videos/Ddlpm9RoYmX/edit', source });
    expect(await screen.findByText(/Check what the AI fixed/)).toBeInTheDocument();
    expect(screen.getByText(/attention pneumophorex/)).toBeInTheDocument();
    expect(screen.getByText(/tension pneumothorax/)).toBeInTheDocument();
  });
});
