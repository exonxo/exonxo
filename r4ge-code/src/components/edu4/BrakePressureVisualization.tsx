import React from 'react';
import {C4, T} from './kit';

/** Qualitative brake-pressure curves (no units, no numbers). `shape(t)` maps 0..1 to 0..1. */
export const PRESSURE = {
  progressive: (t: number) => { const u = Math.min(1, Math.max(0, (t - 0.12) / 0.42)); return 0.86 * u * u * (3 - 2 * u); },
  grab: (t: number) => (t < 0.12 ? 0 : Math.min(1, (t - 0.12) / 0.03)),
  pump: (t: number) => (t < 0.1 ? 0 : 0.42 - 0.42 * Math.cos((t - 0.1) * 26)),
  /** the rider holds; ABS trims in quick small steps */
  abs: (t: number) => { const u = Math.min(1, Math.max(0, (t - 0.08) / 0.22)); const b = 0.86 * u * u * (3 - 2 * u); return t < 0.34 ? b : b - 0.13 * (0.5 - 0.5 * Math.cos((t - 0.34) * 58)); },
} as const;

export const BrakePressureVisualization: React.FC<{x: number; y: number; w: number; h: number; k: number; shape: (t: number) => number; color: string; title: string; rc: string; ghost?: (t: number) => number; dark?: boolean}> = ({x, y, w, h, k, shape, color, title, rc, ghost, dark}) => {
  const line = (fn: (t: number) => number, to: number) => Array.from({length: 121}, (_, i) => i / 120).filter((t) => t <= to + 1e-6).map((t, i) => `${i ? 'L' : 'M'} ${(x + 14 + t * (w - 28)).toFixed(1)} ${(y + h - 14 - fn(t) * (h - 34)).toFixed(1)}`).join(' ');
  const kk = Math.max(0, Math.min(1, k));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={dark ? '#1E1E1E' : '#FFFFFF'} stroke={C4.ink} strokeWidth={4} />
      <path d={`M ${x + 14} ${y + 14} V ${y + h - 12} H ${x + w - 14}`} stroke={dark ? '#6A6E76' : C4.muted} strokeWidth={4} fill="none" strokeLinecap="round" />
      {ghost ? <path d={line(ghost, 1)} stroke={C4.steel} strokeWidth={5} fill="none" strokeDasharray="10 10" /> : null}
      <path d={line(shape, kk)} stroke={color} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <T x={x + w / 2} y={y + h + 40} t={title} size={30} rc={rc} maxW={w + 40} fill={dark ? '#FFFFFF' : C4.ink} />
    </g>
  );
};
