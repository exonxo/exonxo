import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H, W} from '../../../components/corner/road/camera';
import {useSafeId} from '../../../components/moto/ink';
import {ramp} from '../../../lib/anim';
import {rnd} from './world';

/** Cold breath from under a chin bar, or exhaust vapour: a loose cluster of wisps that leaves a point, spreads, slows, rises and thins out. */
export const Breath: React.FC<{x: number; y: number; f: number; /** frames at which a breath starts */ at: readonly number[]; s?: number; vx?: number; vy?: number; k?: number; life?: number}> = ({x, y, f, at, s = 1, vx = 2.2, vy = -1.1, k = 1, life = 40}) => {
  const id = useSafeId();
  return (
    <g>
      <radialGradient id={id}><stop offset="0" stopColor="#DCE8F8" stopOpacity={0.5} /><stop offset="0.45" stopColor="#CFDDF0" stopOpacity={0.22} /><stop offset="1" stopColor="#C2D3EA" stopOpacity={0} /></radialGradient>
      {at.map((t0) => Array.from({length: 16}, (_, i) => {
        const r0 = rnd(t0 * 3 + i), r1 = rnd(t0 * 5 + i * 7), r2 = rnd(t0 + i * 13), t = f - t0 - r2 * 9;
        if (t < 0 || t > life) return null;
        const q = t / life, e = 1 - Math.exp(-3.2 * q), run = life * 0.55 * e, side = (r0 - 0.5) * (18 + 120 * e), r = (9 + 46 * e) * (0.6 + r1 * 0.8);
        return <ellipse key={`${t0}-${i}`} cx={x + (vx * run * (0.35 + r1) + side * 0.75) * s} cy={y + (vy * run * (0.35 + r2) + (r1 - 0.5) * 60 * e - q * q * 34) * s} rx={r * 1.7 * s} ry={r * 0.72 * s} transform={`rotate(${(r0 - 0.5) * 50} ${x} ${y})`} fill={`url(#${id})`} opacity={k * 0.75 * Math.min(1, t / 4) * (1 - q) ** 1.4} />;
      }))}
    </g>
  );
};
/** the exposure bump when a lamp strikes the lens, or a cut on a hit: 1 at `at`, gone after `len` */
export const Flash: React.FC<{f: number; at: number; len?: number; k?: number; col?: string; /** where the light comes from, px */ x?: number; y?: number}> = ({f, at, len = 7, k = 0.5, col = '255,241,210', x = 540, y = 900}) => (f < at || f > at + len ? null : <AbsoluteFill style={{mixBlendMode: 'screen', background: `radial-gradient(circle 1250px at ${x}px ${y}px, rgba(${col},1) 0%, rgba(${col},0.55) 16%, rgba(${col},0.16) 46%, rgba(${col},0) 100%)`, opacity: k * (1 - ramp(f, at, at + len))}} />);
/** drifting dust or frost in a beam */
export const Motes: React.FC<{f: number; n?: number; k?: number; col?: string; y0?: number; y1?: number; seed?: number}> = ({f, n = 26, k = 0.6, col = '#FFF4DC', y0 = 200, y1 = 1500, seed = 0}) => (
  <g fill={col} opacity={k}>{Array.from({length: n}, (_, i) => { const x = (rnd(i + seed) * W + f * (0.5 + rnd(i * 3 + seed)) * 1.4) % W, y = y0 + ((rnd(i * 7 + seed) * (y1 - y0) - f * (0.3 + rnd(i * 5)) * 0.9 + 9000) % (y1 - y0)); return <circle key={i} cx={x} cy={y} r={1.4 + rnd(i * 11) * 3.4} opacity={0.25 + 0.6 * Math.abs(Math.sin(f / 26 + i * 1.9))} />; })}</g>
);
export const Full: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{children}</svg>;
/** tall grass at the edge of the field, close to the lens and out of focus: it flies past below the picture's middle */
export const Reeds: React.FC<{f: number; v: number; y?: number; k?: number}> = ({f, v, y = 1930, k = 1}) => (
  <g style={{filter: 'blur(5px)'}} opacity={k}>
    {Array.from({length: 9}, (_, i) => {
      const per = 2700, x = ((((i * 300 + rnd(i) * 160 - f * v) % per) + per) % per) - 700, h = 250 + rnd(i * 3) * 210;
      return <g key={i} transform={`translate(${x.toFixed(1)} ${y})`}>{Array.from({length: 9}, (_u, j) => { const b = (rnd(i * 9 + j) - 0.5) * 260, q = h * (0.55 + rnd(i * 5 + j) * 0.5), w = 9 + rnd(j + i) * 9, x0 = (j - 4) * 26; return <path key={j} d={`M${x0 - w} 0Q${x0 + b * 0.2} ${-q * 0.6} ${x0 + b} ${-q}Q${x0 + b * 0.35 + w} ${-q * 0.55} ${x0 + w} 0Z`} fill={j % 3 ? '#3A3A1C' : '#57501F'} />; })}</g>;
    })}
  </g>
);
