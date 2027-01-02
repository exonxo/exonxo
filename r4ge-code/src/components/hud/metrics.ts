/**
 * Text metrics for the brand fonts, measured in headless Chrome (advance width in em, per glyph).
 * Lets layout code fit headlines / captions to the safe area deterministically, without DOM
 * measurement (which would race the font loader). Unknown glyphs fall back to the font average.
 */
import type React from 'react';
import {SAFE, VIDEO} from '../../brand/tokens';

export type FontKey = 'headline' | 'inter900' | 'inter800' | 'mono';

const parse = (s: string) => {
  const out: Record<string, number> = {};
  for (const tok of s.trim().split(/\s+/)) {
    const i = tok.lastIndexOf('=');
    const k = tok.slice(0, i);
    out[k === 'SP' ? ' ' : k] = parseFloat(tok.slice(i + 1));
  }
  return out;
};

const TABLE: Record<Exclude<FontKey, 'mono'>, Record<string, number>> = {
  headline: parse(`A=0.954 B=0.930 C=0.939 D=0.933 E=0.860 F=0.807 G=1.012 H=1.009 I=0.395 J=0.764 K=0.988 L=0.786 M=1.178 N=1.007 O=1.008 P=0.865 Q=1.008 R=0.943 S=0.882 T=0.877 U=0.989 V=0.938 W=1.230 X=0.961 Y=0.966 Z=0.877 0=0.811 1=0.731 2=0.809 3=0.813 4=0.819 5=0.813 6=0.815 7=0.746 8=0.828 9=0.815 SP=0.290 .=0.381 ,=0.381 '=0.324 ’=0.324 ?=0.743 !=0.391 :=0.371 -=0.416 …=1.141 ·=0.418 +=0.750 %=1.166 /=0.309 @=1.240`),
  inter900: parse(`A=0.808 B=0.668 C=0.748 D=0.723 E=0.613 F=0.584 G=0.754 H=0.750 I=0.291 J=0.596 K=0.759 L=0.565 M=0.956 N=0.770 O=0.775 P=0.656 Q=0.787 R=0.668 S=0.666 T=0.687 U=0.722 V=0.808 W=1.100 X=0.786 Y=0.775 Z=0.694 0=0.711 1=0.452 2=0.646 3=0.669 4=0.702 5=0.646 6=0.675 7=0.612 8=0.679 9=0.675 SP=0.199 .=0.373 ,=0.373 '=0.372 ’=0.353 ?=0.601 !=0.381 :=0.373 -=0.475 …=1.119 ·=0.373 +=0.693 %=1.044 /=0.412 @=1.059`),
  inter800: parse(`A=0.783 B=0.665 C=0.744 D=0.723 E=0.610 F=0.585 G=0.752 H=0.749 I=0.286 J=0.590 K=0.738 L=0.565 M=0.943 N=0.766 O=0.773 P=0.652 Q=0.782 R=0.662 S=0.660 T=0.677 U=0.727 V=0.783 W=1.077 X=0.761 Y=0.752 Z=0.679 0=0.692 1=0.441 2=0.638 3=0.657 4=0.688 5=0.634 6=0.662 7=0.605 8=0.664 9=0.662 SP=0.219 .=0.353 ,=0.353 '=0.354 ’=0.331 ?=0.579 !=0.358 :=0.353 -=0.471 …=1.058 ·=0.353 +=0.686 %=1.029 /=0.400 @=1.036`),
};
const AVG = {headline: 0.88, inter900: 0.68, inter800: 0.66, mono: 0.6};

/** Width in px of `text` set in `font` at `size` px with `tracking` (em) letter-spacing. */
export const textWidth = (text: string, font: FontKey, size: number, tracking = 0) => {
  if (font === 'mono') return text.length * 0.6 * size + tracking * size * Math.max(0, text.length - 1);
  const t = TABLE[font];
  let w = 0;
  for (const ch of text) {
    const u = ch.toUpperCase();
    // lowercase glyphs are ~12% narrower than caps on average
    w += t[ch] ?? (t[u] !== undefined ? t[u] * (u === ch ? 1 : 0.86) : AVG[font]);
  }
  return (w + tracking * Math.max(0, text.length - 1)) * size;
};

/** Largest font size (≤ max) at which `text` fits in `maxW`. */
export const fitSize = (text: string, font: FontKey, maxW: number, max: number, tracking = 0) =>
  Math.min(max, maxW / textWidth(text, font, 1, tracking));

/** Safe-area helpers (Reels/Shorts UI). */
export const SAFE_X0 = SAFE.left;
export const SAFE_X1 = VIDEO.width - SAFE.right;
export const SAFE_W = SAFE_X1 - SAFE_X0;
export const SAFE_CX = (SAFE_X0 + SAFE_X1) / 2;
export const SAFE_Y0 = SAFE.top;
export const SAFE_Y1 = VIDEO.height - SAFE.bottom;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Sanitised React useId for SVG ids (url(#...) chokes on ':' and '«»'). */
export const svgId = (raw: string, prefix: string) => `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;

/** Outlined comic text: ink stroke drawn under the fill (needs paint-order support, Chrome OK). */
/** Premium pass: no comic outline; a soft shadow keeps legibility over art. */
export const inkText = (stroke: number, color = '#0D0D0D'): React.CSSProperties => ({
  textShadow: `0 ${Math.max(2, stroke * 0.35).toFixed(1)}px ${Math.max(10, stroke * 2.2).toFixed(1)}px rgba(0,0,0,0.55)`,
});
