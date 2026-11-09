import type { StyleId } from '@mr/contracts';

export type StyleTokens = {
  name: string;
  hookBg: string[];
  hookInk: string;
  nameBg: string;
  captionBg: string;
  captionInk: string;
  correct: string;
  wrong: string;
};

/** Placeholder tokens until Imelda's example videos arrive (T06/T07). Palettes always have 4 colours. */
export const STYLE_TOKENS: Record<StyleId, StyleTokens> = {
  blue: {
    name: 'Blue',
    hookBg: ['#0A84FF', '#64D2FF', '#FFD60A', '#FF9F0A'],
    hookInk: '#ffffff',
    nameBg: '#0A84FF',
    captionBg: 'rgba(10,132,255,.85)',
    captionInk: '#ffffff',
    correct: '#30D158',
    wrong: '#FF453A',
  },
  black: {
    name: 'Black',
    hookBg: ['#111111', '#FFD60A', '#64D2FF', '#FF9F0A'],
    hookInk: '#ffffff',
    nameBg: '#111111',
    captionBg: 'rgba(0,0,0,.8)',
    captionInk: '#ffffff',
    correct: '#30D158',
    wrong: '#FF453A',
  },
};

/** Dark hook colours get white text, light ones get near-black. */
export function inkOn(bg: string): string {
  const m = bg.replace('#', '');
  if (m.length !== 6) return '#fff';
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 160 ? '#111' : '#fff';
}
