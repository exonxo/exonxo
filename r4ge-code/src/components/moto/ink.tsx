import React, {useId} from 'react';
import {COLORS} from '../../brand/tokens';

/**
 * Shared ink & halftone primitives for the cm-unit vehicle art.
 * Contour stroke 1.6, detail stroke 0.9 (CONTRACTS §1). Light = upper-front-right.
 */
export const INK = COLORS.ink;
export const LW = 0.95; // outer contour (premium pass: was 1.6)
export const LD = 0.5; // inner detail (premium pass: was 0.9)
export const RIM = '#F3EFE6'; // off-white rim highlight
export type P = [number, number];

// trailing '_' keeps derived ids (id + 's' / 'r' / 'c' in Panel) from colliding with another component's
// plain id: React ids are base-32, so ':r1:' + 'c' used to equal the id made from ':r1c:'.
const safeId = (s: string) => 'm' + s.replace(/[^a-zA-Z0-9]/g, '') + '_';
export const useSafeId = () => safeId(useId());

/**
 * A flat-filled panel with automatic comic shading:
 *  - shadow crescent on the lower/rear edge = panel minus panel shifted toward the light
 *    (darker flat tone + halftone dots),
 *  - thin off-white rim highlight on the upper/front edge,
 *  - ink contour on top.
 */
export const Panel: React.FC<{
  d: string;
  fill: string;
  shade?: string | false; // shadow tone (false = none)
  sh?: P; // how far the lit copy is shifted toward the light (shadow thickness)
  rim?: string | false;
  rimW?: P; // rim highlight thickness (shift away from light)
  stroke?: number;
  ht?: boolean; // halftone over shadow
  opacity?: number;
  strokeColor?: string;
  children?: React.ReactNode; // extra detail clipped to the panel
}> = ({d, fill, shade, sh = [2.5, -3], rim = RIM, rimW = [-0.9, 0.9], stroke = LW, ht = true, opacity, strokeColor = INK, children}) => {
  const id = useSafeId();
  const needClip = !!children;
  return (
    <g opacity={opacity}>
      <defs>
        {shade !== false ? (
          <mask id={id + 's'} maskUnits="userSpaceOnUse" x={-500} y={-500} width={1000} height={1000}>
            <path d={d} fill="#fff" />
            <path d={d} fill="#000" transform={`translate(${sh[0]} ${sh[1]})`} />
          </mask>
        ) : null}
        {rim ? (
          <mask id={id + 'r'} maskUnits="userSpaceOnUse" x={-500} y={-500} width={1000} height={1000}>
            <path d={d} fill="#fff" />
            <path d={d} fill="#000" transform={`translate(${rimW[0]} ${rimW[1]})`} />
          </mask>
        ) : null}
        {needClip ? (
          <clipPath id={id + 'c'}>
            <path d={d} />
          </clipPath>
        ) : null}
      </defs>
      <path d={d} fill={fill} />
      {needClip ? <g clipPath={`url(#${id}c)`}>{children}</g> : null}
      {shade !== false ? (
        <g mask={`url(#${id}s)`}>
          <path d={d} fill={shade ?? 'rgba(0,0,0,0.35)'} />
          {ht ? <path d={d} fill="url(#ht-ink)" /> : null}
        </g>
      ) : null}
      {rim ? <path d={d} fill={rim} mask={`url(#${id}r)`} opacity={0.9} /> : null}
      {stroke > 0 ? <path d={d} fill="none" stroke={strokeColor} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" /> : null}
    </g>
  );
};

/** Polygon path of a tube from a to b with widths wa / wb (round caps optional). */
export const tube = (a: P, b: P, wa: number, wb = wa, round = true): string => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const ha = wa / 2;
  const hb = wb / 2;
  const p1: P = [a[0] + nx * ha, a[1] + ny * ha];
  const p2: P = [b[0] + nx * hb, b[1] + ny * hb];
  const p3: P = [b[0] - nx * hb, b[1] - ny * hb];
  const p4: P = [a[0] - nx * ha, a[1] - ny * ha];
  if (!round) return `M${f(p1)} L${f(p2)} L${f(p3)} L${f(p4)} Z`;
  return `M${f(p1)} L${f(p2)} A${hb} ${hb} 0 0 1 ${f(p3)} L${f(p4)} A${ha} ${ha} 0 0 1 ${f(p1)} Z`;
};

/** Polyline tube (bent pipe) through points with constant width, joined round. */
export const pipe = (pts: P[], w: number): string => {
  // Build left & right offset rails
  const left: P[] = [];
  const right: P[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    left.push([pts[i][0] + (nx * w) / 2, pts[i][1] + (ny * w) / 2]);
    right.push([pts[i][0] - (nx * w) / 2, pts[i][1] - (ny * w) / 2]);
  }
  const r = w / 2;
  return (
    `M${f(left[0])} ` +
    left.slice(1).map((p) => `L${f(p)}`).join(' ') +
    ` A${r} ${r} 0 0 1 ${f(right[right.length - 1])} ` +
    right
      .slice(0, -1)
      .reverse()
      .map((p) => `L${f(p)}`)
      .join(' ') +
    ` A${r} ${r} 0 0 1 ${f(left[0])} Z`
  );
};

export const f = (p: P) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

/** Point along a direction. */
export const along = (o: P, dir: P, l: number): P => [o[0] + dir[0] * l, o[1] + dir[1] * l];
export const perpR = (dir: P): P => [-dir[1], dir[0]]; // rotate +90° (SVG)

/** Fork axis helpers: unit vector up the fork for a rake angle (deg). */
export const forkDir = (rakeDeg: number): P => {
  const r = (rakeDeg * Math.PI) / 180;
  return [-Math.sin(r), -Math.cos(r)];
};
/** Perpendicular pointing forward (to the right of the bike) for a fork dir. */
export const forkFwd = (dir: P): P => [-dir[1], dir[0]];

/** Blink state for indicators, ~1.5 Hz (20-frame period at 30 fps). */
export const blinkOn = (frame: number) => Math.floor(frame / 10) % 2 === 0;

export const Line: React.FC<{d: string; w?: number; c?: string; o?: number}> = ({d, w = LD, c = INK, o}) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

/** Soft light glow (used for head/brake/indicator lamps). */
export const Glow: React.FC<{cx: number; cy: number; r: number; color: string; o?: number}> = ({cx, cy, r, color, o = 0.75}) => {
  const id = useSafeId();
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={o} />
          <stop offset="35%" stopColor={color} stopOpacity={o * 0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </g>
  );
};

export const AMBER = '#FFA51F';
export const AMBER_OFF = '#B9762A';
export const TAIL_RED = '#FF2A1F';
export const TAIL_OFF = '#8E1712';
export const LAMP = '#FFF6D8';
