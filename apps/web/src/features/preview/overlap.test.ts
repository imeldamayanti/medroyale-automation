import { describe, expect, it } from 'vitest';
import { overlayBoxes, STYLE_TOKENS } from './styles';

/** No two overlay elements may overlap at their largest size (hook, players, question, speech). */
describe.each(['blue', 'black'] as const)('%s style: overlay elements do not collide', (id) => {
  const boxes = overlayBoxes(STYLE_TOKENS[id]);
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!;
      const b = boxes[j]!;
      it(`${a.name} / ${b.name}`, () => {
        const vertical = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        const horizontal = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        expect(vertical > 0 && horizontal > 0, `overlap ${vertical.toFixed(2)}% tall, ${horizontal.toFixed(1)}% wide`).toBe(false);
      });
    }
  }
});
