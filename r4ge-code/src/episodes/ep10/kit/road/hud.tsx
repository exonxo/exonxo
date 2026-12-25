import React from 'react';
import {C4, T, faceWidth, pk} from '../../../../components/edu4/kit';
import {EASE, ramp} from '../../../../lib/anim';

/** Teaching overlays of Ep10's road scenes, all in frame px. Green = right, red = wrong, amber = caution. */
const INK = C4.ink;

/** A round badge with a tick (green) or a cross (red). `k` 0..1 pops it in. */
export const Mark: React.FC<{x: number; y: number; r?: number; ok: boolean; k?: number}> = ({x, y, r = 30, ok, k = 1}) => {
  if (k <= 0.01) return null;
  const d = ok ? `M ${-r * 0.46} ${r * 0.04} L ${-r * 0.12} ${r * 0.38} L ${r * 0.5} ${-r * 0.34}` : `M ${-r * 0.36} ${-r * 0.36} L ${r * 0.36} ${r * 0.36} M ${r * 0.36} ${-r * 0.36} L ${-r * 0.36} ${r * 0.36}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`} opacity={Math.min(1, k)}>
      <circle r={r} fill={ok ? C4.good : C4.red} stroke={INK} strokeWidth={Math.max(4, r * 0.13)} />
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/**
 * The three-second count: three numbered cells; the cell of the running second fills from left to right (amber) and
 * turns green when its second is over. `t` = frames since the vehicle ahead passed the post (negative = waiting),
 * so cell n fills during frames (n−1)·30 … n·30 and the count is complete at t = 90.
 */
export const GapCounter: React.FC<{x: number; y: number; t: number; k?: number; rc: string}> = ({x, y, t, k = 1, rc}) => {
  if (k <= 0.01) return null;
  const cw = 150, ch = 150, gap = 22, total = cw * 3 + gap * 2;
  return (
    <g transform={`translate(${x} ${y + (1 - Math.min(1, k)) * -24})`} opacity={Math.min(1, k)}>
      <rect x={-total / 2 - 26} y={-ch / 2 - 26} width={total + 52} height={ch + 52} rx={34} fill={INK} opacity={0.88} />
      {[1, 2, 3].map((n) => {
        const fill = Math.max(0, Math.min(1, (t - (n - 1) * 30) / 30));
        const done = t >= n * 30, run = fill > 0 && !done;
        const x0 = -total / 2 + (n - 1) * (cw + gap);
        const bump = run ? 1 + 0.06 * (1 - ramp(t, (n - 1) * 30, (n - 1) * 30 + 8, EASE.out)) : 1;
        return (
          <g key={n} transform={`translate(${x0 + cw / 2} 0) scale(${bump.toFixed(3)})`}>
            <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={22} fill="#2C2D31" />
            <clipPath id={`${rc}-c${n}`}><rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={22} /></clipPath>
            <rect x={-cw / 2} y={-ch / 2} width={cw * (done ? 1 : fill)} height={ch} fill={done ? C4.good : C4.amber} clipPath={`url(#${rc}-c${n})`} />
            <T x={0} y={44} t={String(n)} size={124} face="head" fill={done || run ? INK : '#8B8D93'} rc={`${rc}-${n}`} />
          </g>
        );
      })}
    </g>
  );
};

/** One row of a tick list: a green tick badge and a word, on a dark plate. `k` pops the row in from the left. */
export const TickRow: React.FC<{x: number; y: number; t: string; k: number; size?: number; rc: string}> = ({x, y, t, k, size = 46, rc}) => {
  if (k <= 0.01) return null;
  const w = faceWidth(t, 'label', size) + size * 2.5, h = size * 1.7;
  const kk = Math.min(1, k);
  return (
    <g transform={`translate(${x - (1 - kk) * 40} ${y})`} opacity={kk}>
      <rect x={0} y={-h / 2} width={w} height={h} rx={h * 0.28} fill={INK} opacity={0.9} />
      <Mark x={h * 0.5} y={0} r={size * 0.56} ok k={pk(k, 0.4, 0.6)} />
      <T x={size * 1.72} y={size * 0.36} t={t} size={size} anchor="start" fill="#FFFFFF" rc={rc} />
    </g>
  );
};

/** A big flat cross for a gap that must not be taken: two red bars with an ink edge. */
export const NoGo: React.FC<{x: number; y: number; s?: number; k: number}> = ({x, y, s = 1, k}) => {
  if (k <= 0.01) return null;
  const d = 'M -44 -44 L 44 44 M 44 -44 L -44 44';
  return (
    <g transform={`translate(${x} ${y}) scale(${(s * k).toFixed(3)})`} opacity={Math.min(1, k)}>
      <path d={d} stroke={INK} strokeWidth={38} strokeLinecap="round" /><path d={d} stroke={C4.red} strokeWidth={24} strokeLinecap="round" />
    </g>
  );
};
