import React from 'react';
import {mix, tiles, useSvgId, W, H} from '../env/common';
import {rnd} from '../env/common';

/**
 * Layered haze for the 'fog' road condition. Not a blur of the frame: flat veils are stacked
 * BETWEEN the parallax layers of a set, so far layers are hidden progressively while the near
 * lane stays crisp. `density` 0..1.
 */
export const FOG_COLORS = {
  morning: {top: '#B9C5CF', mid: '#D3DBE1', low: '#E6EAEC'},
  golden: {top: '#C6B9B6', mid: '#E4D4C6', low: '#F2E4D2'},
} as const;

type FogTime = keyof typeof FOG_COLORS;

/** Opacity of each depth veil for a density (exported so other sets can stack the same way). */
export const fogVeils = (d: number) => {
  const k = Math.max(0, Math.min(1, d));
  return {
    far: Math.min(0.97, 0.3 + 0.68 * k), // sky, horizon tree lines, pylons
    mid: Math.min(0.9, 0.16 + 0.62 * k), // fields, mid trees
    near: Math.min(0.8, 0.06 + 0.62 * k), // roadside trees, huts, signs
    road: 0.42 * k, // far edge of the carriageway (fades to ~0 at the near edge)
    front: 0.07 * k, // everything incl. riders + foreground: softer contrast only
  };
};

/** Full-width veil from y0 to y1 with the fog's vertical tint (darker grey-blue up top). */
export const FogVeil: React.FC<{
  opacity: number; y0?: number; y1?: number; time?: FogTime;
  /** 'down' = opacity fades out toward y1 (for the road surface) */
  fade?: 'none' | 'down';
}> = ({opacity, y0 = 0, y1 = H, time = 'morning', fade = 'none'}) => {
  const id = useSvgId('fogv');
  if (opacity <= 0.001) return null;
  const c = FOG_COLORS[time];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={0} y1={0} x2={0} y2={H} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={c.top} />
          <stop offset={0.5} stopColor={c.mid} />
          <stop offset={0.62} stopColor={c.low} />
          <stop offset={1} stopColor={c.low} />
        </linearGradient>
        {fade === 'down' && (
          <linearGradient id={`${id}-m`} x1={0} y1={y0} x2={0} y2={y1} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset={1} stopColor="#FFFFFF" stopOpacity={0.08} />
          </linearGradient>
        )}
        {fade === 'down' && (
          <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x={0} y={y0} width={W} height={y1 - y0}>
            <rect x={0} y={y0} width={W} height={y1 - y0} fill={`url(#${id}-m)`} />
          </mask>
        )}
      </defs>
      <rect x={0} y={y0} width={W} height={y1 - y0} fill={`url(#${id})`} opacity={opacity} mask={fade === 'down' ? `url(#${id}-mask)` : undefined} />
    </g>
  );
};

/** Slow drifting fog banks (long soft bands) at one depth. */
export const FogBanks: React.FC<{
  frame: number; scroll: number; factor: number; y: number; density: number; time?: FogTime;
  /** band height px (default 90) */
  h?: number; seed?: number; opacity?: number;
}> = ({frame, scroll, factor, y, density, time = 'morning', h = 90, seed = 1, opacity = 0.55}) => {
  const id = useSvgId('fogb');
  if (density <= 0.001) return null;
  const c = FOG_COLORS[time];
  const per = 760;
  return (
    <g>
      <defs>
        <filter id={id} x="-30%" y="-200%" width="160%" height="500%">
          <feGaussianBlur stdDeviation={`${(h * 0.6).toFixed(1)} ${(h * 0.22).toFixed(1)}`} />
        </filter>
      </defs>
      <g filter={`url(#${id})`} opacity={Math.min(1, opacity * (0.4 + density))}>
        {tiles(scroll + frame * 4 / Math.max(0.05, factor), factor, per, seed * 131, 600).map(({k, x}) => {
          const w = 560 + rnd(k * 3.3 + seed) * 420;
          const dy = (rnd(k * 5.1 + seed) - 0.5) * h * 0.8;
          return <ellipse key={k} cx={x + w / 2} cy={y + dy} rx={w / 2} ry={h * (0.35 + rnd(k * 1.7 + seed) * 0.3)} fill={mix(c.low, '#FFFFFF', 0.25)} />;
        })}
      </g>
    </g>
  );
};
