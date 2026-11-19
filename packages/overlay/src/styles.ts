import type { StyleId } from '@mr/contracts';

/** Where and how each overlay element is drawn for one style (see STYLE_TOKENS below). */
export type StyleTokens = {
  name: string;
  font: string;
  ink: string;
  stroke: string;
  /** Hook box (trial-reel format, 0–3.5 s): top % and left/right insets %, palette of 4. */
  hook: { top: number; left: number; right: number; size: number };
  hookBg: string[];
  /** Names centred at xLeft/xRight; long names shrink to fit maxWidth (cqw). */
  names: { top: number; xLeft: number; xRight: number; maxWidth: number; size: number; weight: number; layout: 'inline' | 'stacked'; strokeW: number };
  /** The score sits right under the name block, `gap` cqw below it, so the pair stays together whatever the name layout. */
  score: { gap: number; size: number; weight: number; strokeW: number };
  /** Question block, centred (equal left/right insets). It may sit under Instagram's UI: Imelda's call, 2026-11-10. */
  question: { top: number; left: number; right: number; maxLines: number; size: number; weight: number; treatment: 'box' | 'outline'; boxBg?: string; strokeW: number };
  /** Speech, centred on the frame (width cqw), whoever speaks. Also free to sit under Instagram's UI. */
  speech: { top: number; width: number; size: number; weight: number; strokeW: number };
  answer: { size: number; correct: string; wrong: string };
};

const H = 1080 / 1920; // cqw (width %) → height %
const LH = 1.12;

/** Rectangles (in % of the frame) each element can fill at its largest, for the safe-zone test. */
export function overlayBoxes(s: StyleTokens) {
  const nameLines = s.names.layout === 'stacked' ? 2 : 1;
  /** Name block (its tallest case), gap, then the score. */
  const playerHeight = (s.names.size * LH * nameLines + s.score.gap + s.score.size * LH) * H;
  const qLH = s.question.treatment === 'box' ? 1.45 : LH;
  const speechSize = Math.max(s.speech.size, s.answer.size);
  const box = (name: string, top: number, height: number, left: number, right: number) => ({ name, top, bottom: top + height, left, right });
  return [
    box('hook', s.hook.top, (s.hook.size * 1.15 * 2 + 3.2) * H, s.hook.left, 100 - s.hook.right),
    box('left player', s.names.top, playerHeight, s.names.xLeft - s.names.maxWidth / 2, s.names.xLeft + s.names.maxWidth / 2),
    box('right player', s.names.top, playerHeight, s.names.xRight - s.names.maxWidth / 2, s.names.xRight + s.names.maxWidth / 2),
    box('question', s.question.top, s.question.size * qLH * s.question.maxLines * H + 0.6, s.question.left, 100 - s.question.right),
    box('speech', s.speech.top, speechSize * LH * 2 * H, 50 - s.speech.width / 2, 50 + s.speech.width / 2),
  ];
}

/**
 * Locked style tokens, measured from Imelda's reference reels (720×1280), then moved inside the
 * Instagram safe zone (SafeZone.tsx):
 *   Blue  = instagram.com/reel/DVV3D81DHUB  (16-Doctor Tournament, Franceska vs Sajid)
 *   Black = instagram.com/reel/DV1bJFyjDOt  (Round of 16 Match 5, Sandy vs Ben)
 * `top` values are % of frame height; `x`/`size`/`stroke` are % of frame width (cqw).
 * Full spec: styles/STYLE-SPEC.md.
 */
export const STYLE_TOKENS: Record<StyleId, StyleTokens> = {
  blue: {
    name: 'Blue',
    font: "'Montserrat', 'Inter', sans-serif",
    ink: '#FFFFFF',
    stroke: '#1F2F86',
    hook: { top: 13.6, left: 7.5, right: 6.5, size: 5.4 },
    hookBg: ['#4048DC', '#64D2FF', '#FFD60A', '#FF9F0A'],
    names: { top: 37.6, xLeft: 28, xRight: 72, maxWidth: 40, size: 4.7, weight: 800, layout: 'inline', strokeW: 0.8 },
    score: { gap: 0.4, size: 8.3, weight: 800, strokeW: 1.1 },
    question: { top: 68.2, left: 8, right: 8, maxLines: 3, size: 3.9, weight: 700, treatment: 'box', boxBg: '#4048DC', strokeW: 0 },
    speech: { top: 81.4, width: 84, size: 4.4, weight: 700, strokeW: 0.6 },
    answer: { size: 5.2, correct: '#00F820', wrong: '#FF453A' },
  },
  black: {
    name: 'Black',
    font: "'Montserrat', 'Inter', sans-serif",
    ink: '#FFFFFF',
    stroke: '#000000',
    hook: { top: 13.6, left: 7.5, right: 6.5, size: 5.4 },
    hookBg: ['#111111', '#FFD60A', '#64D2FF', '#FF9F0A'],
    names: { top: 30.4, xLeft: 29, xRight: 71, maxWidth: 40, size: 5.6, weight: 700, layout: 'stacked', strokeW: 0.7 },
    score: { gap: 0.8, size: 4.6, weight: 700, strokeW: 0.6 },
    question: { top: 68.2, left: 8, right: 8, maxLines: 4, size: 3.6, weight: 500, treatment: 'outline', strokeW: 0.35 },
    speech: { top: 79.5, width: 84, size: 4.4, weight: 500, strokeW: 0.45 },
    answer: { size: 5.5, correct: '#00F820', wrong: '#FF453A' },
  },
};

/**
 * A round outline drawn as a ring of shadows. A text stroke has pointed corners that poke out of the
 * letter ("3", "R"); CapCut's stroke is round, and so is this. `radius` is in cqw.
 */
export function outlineShadow(radius: number, color: string, steps = 24): string | undefined {
  if (radius <= 0) return undefined;
  const r3 = (n: number) => Math.round(n * 1000) / 1000;
  return Array.from({ length: steps }, (_, i) => {
    const a = (2 * Math.PI * i) / steps;
    return `${r3(radius * Math.cos(a))}cqw ${r3(radius * Math.sin(a))}cqw 0 ${color}`;
  }).join(', ');
}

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
