import type { StyleId } from '@mr/contracts';

/**
 * Locked style tokens, measured from Imelda's reference reels (720×1280):
 *   Blue  = instagram.com/reel/DVV3D81DHUB  (16-Doctor Tournament, Franceska vs Sajid)
 *   Black = instagram.com/reel/DV1bJFyjDOt  (Round of 16 Match 5, Sandy vs Ben)
 * `top` values are % of frame height; `x`/`size`/`stroke` are % of frame width (cqw).
 * Full spec: styles/STYLE-SPEC.md.
 */
export type StyleTokens = {
  name: string;
  font: string;
  ink: string;
  stroke: string;
  names: { top: number; xLeft: number; xRight: number; size: number; weight: number; layout: 'inline' | 'stacked'; strokeW: number };
  score: { top: number; size: number; weight: number; strokeW: number };
  question: { top: number; size: number; weight: number; treatment: 'box' | 'outline'; boxBg?: string; strokeW: number };
  /** Speech captions: on the speaker's side at xLeft/xRight; a correct answer centres. */
  speech: { top: number; xLeft: number; xRight: number; size: number; weight: number; strokeW: number };
  answer: { size: number; correct: string; wrong: string };
  /** Hook box (trial-reel format, 0–3.5 s). Always 4 colours. */
  hookBg: string[];
};

export const STYLE_TOKENS: Record<StyleId, StyleTokens> = {
  blue: {
    name: 'Blue',
    font: "'Montserrat', 'Inter', sans-serif",
    ink: '#FFFFFF',
    stroke: '#1F2F86',
    names: { top: 37.6, xLeft: 26, xRight: 77, size: 4.7, weight: 800, layout: 'inline', strokeW: 0.8 },
    score: { top: 42.2, size: 8.3, weight: 800, strokeW: 1.1 },
    question: { top: 70.9, size: 3.9, weight: 700, treatment: 'box', boxBg: '#4048DC', strokeW: 0 },
    speech: { top: 74.5, xLeft: 25, xRight: 77, size: 4.4, weight: 700, strokeW: 0.6 },
    answer: { size: 5.2, correct: '#00F820', wrong: '#FF453A' },
    hookBg: ['#4048DC', '#64D2FF', '#FFD60A', '#FF9F0A'],
  },
  black: {
    name: 'Black',
    font: "'Montserrat', 'Inter', sans-serif",
    ink: '#FFFFFF',
    stroke: '#000000',
    names: { top: 30.4, xLeft: 29, xRight: 70, size: 5.6, weight: 700, layout: 'stacked', strokeW: 0.7 },
    score: { top: 40.6, size: 4.6, weight: 700, strokeW: 0.6 },
    question: { top: 68.4, size: 3.6, weight: 500, treatment: 'outline', strokeW: 0.35 },
    speech: { top: 72.5, xLeft: 28, xRight: 72, size: 4.4, weight: 500, strokeW: 0.45 },
    answer: { size: 5.5, correct: '#00F820', wrong: '#FF453A' },
    hookBg: ['#111111', '#FFD60A', '#64D2FF', '#FF9F0A'],
  },
};

/** Dark hook colours get white text, light ones get near-black. */
export function inkOn(bg: string): string {
  const m = bg.replace('#', '');
  if (m.length !== 6) return '#fff';
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 160 ? '#111' : '#fff';
}

/**
 * Shrink a one-line label so it fits `maxWidth` (cqw). Montserrat bold averages ~0.62 em per character;
 * an editor in CapCut would shrink a long name the same way instead of letting it leave the frame.
 */
export function fitSize(text: string, base: number, maxWidth = 44, charWidth = 0.62): number {
  const needed = text.length * charWidth * base;
  return needed <= maxWidth ? base : Math.floor((maxWidth / (text.length * charWidth)) * 100) / 100;
}
