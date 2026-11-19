import { describe, expect, it } from 'vitest';
import { SAFE_ZONE } from './SafeZone';
import { overlayBoxes, STYLE_TOKENS } from './styles';

describe('SAFE_ZONE', () => {
  it('matches the Instagram Reels spec for 1080×1920 (Imelda, 2026-11-10)', () => {
    expect(SAFE_ZONE).toEqual({
      top: (250 / 1920) * 100,
      bottom: (420 / 1920) * 100,
      left: (70 / 1080) * 100,
      rightUpper: (55 / 1080) * 100,
      rightLower: (193 / 1080) * 100,
      split: ((250 + 860) / 1920) * 100,
    });
  });
});

/** Subtitles are centred and may sit under Instagram's UI (Imelda, 2026-11-10); everything else stays inside. */
const SUBTITLES = ['question', 'speech'];

describe.each(['blue', 'black'] as const)('%s style subtitles', (id) => {
  for (const box of overlayBoxes(STYLE_TOKENS[id]).filter((b) => SUBTITLES.includes(b.name))) {
    it(`${box.name} is centred and inside the frame`, () => {
      expect(box.left + box.right).toBeCloseTo(100, 5);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(100);
    });
  }
});

describe.each(['blue', 'black'] as const)('%s style stays inside the safe zone', (id) => {
  const z = SAFE_ZONE;
  for (const box of overlayBoxes(STYLE_TOKENS[id]).filter((b) => !SUBTITLES.includes(b.name))) {
    it(`${box.name} (top ${box.top.toFixed(1)}–${box.bottom.toFixed(1)}%, x ${box.left.toFixed(1)}–${box.right.toFixed(1)}%)`, () => {
      expect(box.top).toBeGreaterThanOrEqual(z.top);
      expect(box.bottom).toBeLessThanOrEqual(100 - z.bottom);
      expect(box.left).toBeGreaterThanOrEqual(z.left);
      const rightLimit = 100 - (box.bottom > z.split ? z.rightLower : z.rightUpper);
      expect(box.right).toBeLessThanOrEqual(rightLimit);
    });
  }
});
