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

  it('colours a correct answer green in the centre and shows the score', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" time={13} />);
    const answer = screen.getByText('Lithium');
    expect(answer).toHaveAttribute('data-verdict', 'correct');
    expect(answer).toHaveAttribute('data-place', 'center');
    expect(screen.getByTestId('score-left')).toHaveTextContent('1');
    expect(screen.getByTestId('score-right')).toHaveTextContent('0');
  });

  it('puts a wrong answer in red on the speaker side', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="black" time={21} />);
    const answer = screen.getByText('Valproate');
    expect(answer).toHaveAttribute('data-verdict', 'wrong');
    expect(answer).toHaveAttribute('data-place', 'right');
  });
});

describe('PhonePreview reference styles', () => {
  it('blue: question in an indigo box, names on one line with the role', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" time={6} />);
    const q = screen.getByTestId('question');
    expect(q).toHaveTextContent('1. Which drug is first-line');
    expect(q).toHaveAttribute('data-treatment', 'box');
    expect(screen.getByTestId('name-left')).toHaveTextContent('Dr Ash F2');
  });

  it('black: question as outlined text, role on its own line', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="black" time={6} />);
    expect(screen.getByTestId('question')).toHaveAttribute('data-treatment', 'outline');
    expect(screen.getByTestId('name-right').querySelectorAll('[data-line]')).toHaveLength(2);
  });
});

describe('PhonePreview videoTime', () => {
  it('can freeze the video at a different time than the overlay', () => {
    const { container } = render(<PhonePreview src="/x.mp4" edl={fixtureEdl} styleId="blue" time={6} videoTime={9} />);
    expect(container.querySelector('video')).toHaveAttribute('data-video-time', '9');
    expect(screen.getByTestId('question')).toBeInTheDocument();
  });
});

describe('PhonePreview speech text', () => {
  it('keeps the original spacing around the coloured answer', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" time={13} />);
    expect(screen.getByTestId('speech')).toHaveTextContent(/^Is it Lithium\?$/);
  });
});

describe('PhonePreview player', () => {
  it('turns off the browser fullscreen (it shows the raw video without our overlay) and never crops', () => {
    const { container } = render(<PhonePreview src="/x.mp4" edl={fixtureEdl} styleId="blue" />);
    const v = container.querySelector('video')!;
    expect(v.getAttribute('controlslist')).toMatch(/nofullscreen/);
    expect(v.style.objectFit).toBe('contain');
  });

  it('can draw the Instagram safe zone', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" showSafeZone />);
    expect(screen.getByTestId('safe-zone')).toBeInTheDocument();
  });
});
