import React from 'react';

/** Newbie's helmet mark (`helmet-x` in looks.ts): a plain painted X, two crossed strokes. Not styled like any brand. */
export const X_PAINT = '#ECEEF0';
export const HelmetX: React.FC<{x?: number; y?: number; w: number; h: number; s: number; rotate?: number; shade?: boolean}> = ({x = 0, y = 0, w, h, s, rotate = 0, shade = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`} fill="none" strokeLinecap="butt">
    <path d={`M ${-w} ${-h} L ${w} ${h} M ${w} ${-h} L ${-w} ${h}`} stroke="#08090B" strokeWidth={s + 0.7} />
    <path d={`M ${-w} ${-h} L ${w} ${h} M ${w} ${-h} L ${-w} ${h}`} stroke={X_PAINT} strokeWidth={s} />
    {/* the half away from the sun is a step cooler */}
    {shade ? <path d={`M ${-w} ${-h} L ${-s * 0.35} ${(-h * s * 0.35) / w} M ${-s * 0.35} ${(h * s * 0.35) / w} L ${-w} ${h}`} stroke="#CBD1D9" strokeWidth={s} /> : null}
  </g>
);
