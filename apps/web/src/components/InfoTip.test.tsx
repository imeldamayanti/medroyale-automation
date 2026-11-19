import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoTip } from './InfoTip';

describe('InfoTip', () => {
  it('is a button named after the term, linked to its explanation', () => {
    render(<InfoTip term="Median views">The middle number of views.</InfoTip>);
    const btn = screen.getByRole('button', { name: 'What is Median views?' });
    const tip = document.getElementById(btn.getAttribute('aria-describedby')!)!;
    expect(tip).toHaveAttribute('role', 'tooltip');
    expect(tip.textContent).toContain('The middle number of views.');
    expect(tip.textContent).toContain('Median views');
  });

  it('opens on click, closes on a second click, on Escape and when focus leaves', () => {
    render(<InfoTip term="Hook">Text on screen.</InfoTip>);
    const btn = screen.getByRole('button', { name: 'What is Hook?' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    fireEvent.keyDown(btn, { key: 'Escape' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    fireEvent.blur(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'false');
  });

  it('can line the pop-up up with its right edge so it stays inside a card', () => {
    const { container } = render(<InfoTip term="Numbers" align="right">x</InfoTip>);
    expect(container.querySelector('.tip-pop')).toHaveClass('right');
  });
});
