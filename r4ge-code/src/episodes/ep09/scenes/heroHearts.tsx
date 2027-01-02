import React from 'react';
import {ramp} from '../../../lib/anim';

/** a comic heart, about 56 wide, its middle near (0, -6) */
export const HEART = 'M 0 22 C -38 -6 -28 -32 -11 -32 C -4 -32 0 -26 0 -20 C 0 -26 4 -32 11 -32 C 28 -32 38 -6 0 22 Z';
/** 0..1: how hard a heart thumps at frame f */
export const pulseOf = (f: number, beats: readonly number[], tau = 3.4) => beats.reduce((a, b) => (f >= b ? Math.max(a, Math.exp(-(f - b) / tau)) : a), 0);

/**
 * Two glowing comic hearts ON the visor glass (RiderFront `visorArt`: visor space, x ±12, y −7..4, clipped and turned with the
 * helmet). They pop in at `on`, thump on `beats` and fade between `off[0]` and `off[1]`. Opaque glass stays opaque.
 */
export const VisorHearts: React.FC<{f: number; on: number; beats: readonly number[]; off?: [number, number]; id: string}> = ({f, on, beats, off, id}) => {
  if (f < on || (off && f >= off[1])) return null;
  const inn = ramp(f, on, on + 4), over = f < on + 9 ? 0.2 * Math.sin(((f - on) / 9) * Math.PI) : 0;
  const p = pulseOf(f, beats), o = inn * (off ? 1 - ramp(f, off[0], off[1]) : 1), s = 0.172 * inn * (1 + over + 0.2 * p);
  return (
    <g opacity={o} stroke="none">
      <radialGradient id={`${id}h`}><stop offset="0" stopColor="#FF7FB4" stopOpacity={0.95} /><stop offset="0.55" stopColor="#FF2E7E" stopOpacity={0.5} /><stop offset="1" stopColor="#FF2E7E" stopOpacity={0} /></radialGradient>
      <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF86B0" /><stop offset="0.45" stopColor="#FF3D83" /><stop offset="1" stopColor="#E3125F" /></linearGradient>
      <rect x={-15} y={-11} width={30} height={20} fill="#2A0418" opacity={0.72} />
      {[-1, 1].map((q) => (
        <g key={q} transform={`translate(${q * 5.75} -1.1)`}>
          <circle r={7.4 + 2.2 * p} fill={`url(#${id}h)`} opacity={0.75 + 0.25 * p} />
          <g transform={`rotate(${q * 5}) scale(${s.toFixed(4)}) translate(0 5)`}>
            <path d={HEART} fill={`url(#${id}f)`} stroke="#FFE3EE" strokeWidth={3.4} strokeLinejoin="round" />
            <path d="M -18 -21 C -22 -17 -22 -11 -19 -6" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          </g>
        </g>
      ))}
    </g>
  );
};
