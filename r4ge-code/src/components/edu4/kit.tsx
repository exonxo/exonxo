import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';
import {E, drawOn, popK} from '../hud/ep03/common';
import {fitSize, textWidth, type FontKey} from '../hud/metrics';

/**
 * Ep04 braking kit ("edu4"): shared stage and primitives. Everything is a pure function of its props.
 * Colour code: green = correct / protected, R4GE red = braking or wrong, amber = reaction / caution.
 */
export const C4 = {ink: E.ink, paper: '#F1EDE4', grid: '#DCD5C7', road: '#3E4147', roadDark: '#2A2C31', red: E.bad, good: E.good, amber: '#FFB81F', muted: '#6B675F', steel: '#9AA0A8'} as const;

type Face = 'head' | 'label' | 'mono';
const FACE: Record<Face, {key: FontKey; style: React.CSSProperties; track: number}> = {
  head: {key: 'headline', style: {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, letterSpacing: '-0.01em'}, track: -0.01},
  label: {key: 'inter800', style: {fontFamily: FONTS.body, fontWeight: 800, letterSpacing: '0.03em'}, track: 0.03},
  mono: {key: 'mono', style: {fontFamily: FONTS.mono, fontWeight: 800}, track: 0},
};
export const faceWidth = (t: string, face: Face, size: number) => textWidth(t, FACE[face].key, size, FACE[face].track);

/** SVG text, shrunk to `maxW` if needed. */
export const T: React.FC<{x: number; y: number; t: string; size: number; face?: Face; fill?: string; anchor?: 'start' | 'middle' | 'end'; maxW?: number; rc: string; k?: number; rise?: number}> = ({x, y, t, size, face = 'label', fill = C4.ink, anchor = 'middle', maxW, rc, k = 1, rise = 14}) => {
  if (k <= 0.01) return null;
  const F = FACE[face];
  const s = maxW ? Math.min(size, fitSize(t, F.key, maxW, size, F.track)) : size;
  return (
    <text data-rc={rc} x={x} y={y + (1 - Math.min(1, k)) * rise} textAnchor={anchor} fontSize={s} fill={fill} opacity={Math.min(1, k)} style={F.style}>
      {t}
    </text>
  );
};

/** Solid pill label. */
export const Pill: React.FC<{x: number; y: number; t: string; size?: number; bg?: string; fg?: string; k?: number; rc: string; face?: Face}> = ({x, y, t, size = 34, bg = C4.ink, fg = '#FFFFFF', k = 1, rc, face = 'label'}) => {
  if (k <= 0.01) return null;
  const w = faceWidth(t, face, size) + size * 1.1;
  const h = size * 1.62;
  return (
    <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`} opacity={Math.min(1, k)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.24} fill={bg} />
      <text data-rc={rc} x={0} y={size * 0.36} textAnchor="middle" fontSize={size} fill={fg} style={FACE[face].style}>
        {t}
      </text>
    </g>
  );
};

/** Straight arrow that draws on (k 0..1). */
export const Arrow: React.FC<{a: [number, number]; b: [number, number]; w?: number; color: string; k?: number; outline?: string}> = ({a, b, w = 14, color, k = 1, outline = C4.ink}) => {
  const kk = Math.max(0, Math.min(1, k));
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * kk;
  if (L < 4) return null;
  const deg = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const hd = Math.min(w * 1.9, L * 0.7);
  const d = `M 0 ${-w / 2} L ${L - hd} ${-w / 2} L ${L - hd} ${-w * 1.25} L ${L} 0 L ${L - hd} ${w * 1.25} L ${L - hd} ${w / 2} L 0 ${w / 2} Z`;
  return <path d={d} transform={`translate(${a[0]} ${a[1]}) rotate(${deg.toFixed(2)})`} fill={color} stroke={outline} strokeWidth={4} strokeLinejoin="round" />;
};

/** Dimension bracket over a horizontal span. */
export const Bracket: React.FC<{x0: number; x1: number; y: number; color?: string; k?: number; tick?: number; w?: number}> = ({x0, x1, y, color = C4.ink, k = 1, tick = 16, w = 6}) => (
  <path d={`M ${x0} ${y + tick} L ${x0} ${y} L ${x1} ${y} L ${x1} ${y + tick}`} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" {...drawOn(k)} />
);

/** Drawing-board stage: warm paper with a light grid; optional asphalt base (captions sit on it). */
export const Stage: React.FC<{roadY?: number; children?: React.ReactNode; scroll?: number}> = ({roadY = 1236, children, scroll = 0}) => (
  <AbsoluteFill style={{background: C4.paper}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <path d={Array.from({length: 13}, (_, i) => `M ${i * 90} 0 V ${roadY}`).join(' ') + Array.from({length: Math.ceil(roadY / 90)}, (_, i) => ` M 0 ${i * 90 + 30} H 1080`).join('')} stroke={C4.grid} strokeWidth={2} fill="none" />
      <rect x={0} y={roadY} width={1080} height={1920 - roadY} fill={C4.road} />
      <rect x={0} y={roadY} width={1080} height={7} fill={C4.ink} />
      <rect x={0} y={1560} width={1080} height={360} fill={C4.roadDark} />
      <path d={Array.from({length: 9}, (_, i) => `M ${((((i * 180 - scroll) % 1620) + 1620) % 1620) - 180} 1556 h 100`).join(' ')} stroke="#F2EFE4" strokeWidth={10} opacity={0.5} />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Section header (Horizon-style headline) with a red rule. */
export const Header: React.FC<{f: number; at: number; t: string; out?: number; y?: number; rc: string; size?: number; fill?: string}> = ({f, at, t, out, y = 322, rc, size = 74, fill = C4.ink}) => {
  const k = ramp(f, at, at + 8, EASE.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, EASE.in));
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      <rect x={72} y={y + 20} width={150 * k} height={10} fill={C4.red} />
      <T x={72} y={y} t={t} size={size} face="head" anchor="start" maxW={900} rc={rc} k={k} fill={fill} />
    </g>
  );
};

export const pk = popK;
/** Piecewise-linear map (display frame → simulation frame). */
export const pw = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1];
      const [b, vb] = pts[i];
      return b === a ? vb : va + ((vb - va) * (f - a)) / (b - a);
    }
  }
  return pts[pts.length - 1][1];
};
