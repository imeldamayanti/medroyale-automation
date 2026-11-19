import { fixtureEdl } from '@mr/contracts';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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

  it('shows a wrong answer in red, centred like every subtitle', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="black" time={21} />);
    const answer = screen.getByText('Valproate');
    expect(answer).toHaveAttribute('data-verdict', 'wrong');
    expect(answer).toHaveAttribute('data-place', 'center');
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

describe('PhonePreview cut (the video starts at question 1)', () => {
  const cut = { ...fixtureEdl, trimIn: 20, trimOut: 50 };
  const setup = () => {
    const { container } = render(<PhonePreview src="/x.mp4" edl={cut} styleId="blue" />);
    return container.querySelector('video')!;
  };

  it('starts at the cut, not at 0:00', () => {
    const v = setup();
    fireEvent.loadedMetadata(v);
    expect(v.currentTime).toBe(20);
  });

  it('jumps forward when playback is before the cut', () => {
    const v = setup();
    v.currentTime = 3;
    fireEvent.timeUpdate(v);
    expect(v.currentTime).toBe(20);
  });

  it('stops at the end of the cut and plays again from the start of it', () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
    const v = setup();
    v.currentTime = 50.2;
    fireEvent.timeUpdate(v);
    expect(pause).toHaveBeenCalled();
    fireEvent.play(v);
    expect(v.currentTime).toBe(20);
    pause.mockRestore();
  });
});

describe('PhonePreview names and scores', () => {
  it.each(['blue', 'black'] as const)('%s: each score sits in the same column as its player name, directly under it', (id) => {
    render(<PhonePreview edl={fixtureEdl} styleId={id} time={13} />);
    for (const side of ['left', 'right']) {
      const column = screen.getByTestId(`player-${side}`);
      expect(column).toContainElement(screen.getByTestId(`name-${side}`));
      expect(column).toContainElement(screen.getByTestId(`score-${side}`));
    }
  });

  it('a name without a role leaves no gap above the score (black style, one line)', () => {
    render(<PhonePreview edl={{ ...fixtureEdl, players: { left: 'Dr Nikita', right: 'Dr Adesa' } }} styleId="black" time={13} />);
    expect(screen.getByTestId('name-left').querySelectorAll('[data-line]')).toHaveLength(1);
    expect(screen.getByTestId('player-left').children).toHaveLength(2);
  });
});

describe('PhonePreview subtitles are centred', () => {
  it.each(['blue', 'black'] as const)('%s: speech and question sit in the middle of the frame, even where Instagram covers them', (id) => {
    render(<PhonePreview edl={fixtureEdl} styleId={id} time={13} />);
    expect(screen.getByTestId('speech').style.left).toBe('50%');
    const { rerender } = render(<PhonePreview edl={fixtureEdl} styleId={id} time={6} />);
    const box = screen.getAllByTestId('question')[0]!.parentElement!;
    expect(box.style.left).toBe(box.style.right);
    rerender(<></>);
  });
});

describe('PhonePreview outlines', () => {
  it('draw the outline as a round ring of shadows, because a text stroke grows sharp spikes on corners like the 3 and the R', () => {
    render(<PhonePreview edl={fixtureEdl} styleId="blue" time={13} />);
    const score = screen.getByTestId('score-left').querySelector('span')!;
    expect((score.style.textShadow.match(/cqw/g) ?? []).length).toBeGreaterThanOrEqual(48);
    expect(score.style.getPropertyValue('-webkit-text-stroke')).toBe('');
  });
});
