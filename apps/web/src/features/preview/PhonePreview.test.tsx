import { fixtureEdl } from '@mr/contracts';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PhonePreview } from './PhonePreview';

describe('PhonePreview', () => {
  it('shows a placeholder with the hook when there is no video', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" time={1} />);
    expect(screen.getByTestId('preview-placeholder')).toBeInTheDocument();
    expect(screen.getByText('F2 vs Registrar. Guess who revised longer.')).toBeInTheDocument();
  });

  it('colours a correct answer green on the speaker side and shows the score', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" time={13} />);
    const answer = screen.getByText('Lithium');
    expect(answer).toHaveAttribute('data-verdict', 'correct');
    expect(answer).toHaveAttribute('data-place', 'left');
    expect(screen.getByTestId('score')).toHaveTextContent('1 – 0');
  });

  it('keeps a wrong answer centered and red', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="black" time={21} />);
    const answer = screen.getByText('Valproate');
    expect(answer).toHaveAttribute('data-verdict', 'wrong');
    expect(answer).toHaveAttribute('data-place', 'center');
  });
});
