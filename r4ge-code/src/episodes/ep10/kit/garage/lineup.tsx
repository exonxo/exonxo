import React from 'react';
import {Motorcycle} from '../../../../components/moto';
import {EASE, ramp} from '../../../../lib/anim';
import {GARAGE} from '../GarageSet';
import {INK, MAP} from './ui';

/**
 * The whole-bike pictures of the board: the Hunter, large and in colour, as the example;
 * and three grey outlines round it (a sport bike, a cruiser, an adventure bike): the same six letters fit any of them.
 */
export const BIG = {x: 349, y: GARAGE.floorY, s: 3.0};
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;
/** the Hunter between its large place (k = 0) and the small map in the header (k = 1) */
export const hunterAt = (k: number) => ({x: mixN(BIG.x, MAP.x, k), y: mixN(BIG.y, MAP.y, k), s: mixN(BIG.s, MAP.s, k)});
/** a part of the Hunter (cm from the rear axle's ground point) on screen, for a given k */
export const hunterPoint = (k: number, p: readonly [number, number]): [number, number] => { const h = hunterAt(k); return [h.x + p[0] * h.s, h.y + p[1] * h.s]; };
export const BigHunter: React.FC<{k?: number}> = ({k = 0}) => {
  const h = hunterAt(k);
  return (
    <g transform={`translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) scale(${h.s.toFixed(4)})`}>
      {k < 0.6 ? <ellipse cx={64} cy={1.5} rx={118} ry={5} fill="#000000" opacity={0.2 * (1 - k / 0.6)} /> : null}
      <g style={k > 0.001 ? {filter: `grayscale(${k.toFixed(3)}) contrast(${mixN(1, 0.8, k).toFixed(3)}) brightness(${mixN(1, 1.15, k).toFixed(3)})`} : undefined}>
        <Motorcycle variant="hunter350" frame={0} detail={k > 0.6 ? 'low' : undefined} shadow={false} headlight={false} />
      </g>
      {k > 0.6 ? <path d="M -44 0.5 H 172" stroke="#8E8674" strokeWidth={3} strokeLinecap="round" opacity={(k - 0.6) / 0.4} /> : null}
    </g>
  );
};

const GHOSTS = [
  {variant: 'r15', x: 122, y: 852},
  {variant: 'ronin', x: 444, y: 724},
  {variant: 'himalayan', x: 742, y: 852},
] as const;
const GS = 1.45;
/** the three grey outlines: each rises in from `at` (a few frames apart) and they fade together from `out` */
export const Ghosts: React.FC<{f: number; at: number; out: number}> = ({f, at, out}) => {
  const o = 1 - ramp(f, out, out + 9, EASE.in);
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {GHOSTS.map((g, i) => {
        const k = ramp(f, at + i * 4, at + i * 4 + 9, EASE.out);
        if (k <= 0.01) return null;
        return (
          <g key={g.variant} opacity={k} transform={`translate(${g.x} ${(g.y + 26 * (1 - k)).toFixed(1)}) scale(${GS})`}>
            <path d="M -40 0.5 H 190" stroke="#A39B8A" strokeWidth={2.4} strokeLinecap="round" />
            <g style={{filter: 'grayscale(1) brightness(1.7) contrast(0.35)'}}><Motorcycle variant={g.variant} frame={0} detail="low" shadow={false} headlight={false} /></g>
          </g>
        );
      })}
    </g>
  );
};

/** a spanner in a white disc: "fix it" */
export const SpannerBadge: React.FC<{k: number; x: number; y: number; r?: number}> = ({k, x, y, r = 46}) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)}) rotate(${(-40 + 28 * Math.min(1, k)).toFixed(1)})`} strokeLinejoin="round" strokeLinecap="round">
      <circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <g transform={`scale(${r / 46})`}>
        <path d="M -8 -6 L 8 -6 L 8 30 Q 0 38 -8 30 Z" fill="#B9BEC5" stroke={INK} strokeWidth={4} />
        <path d="M -17 -30 L -17 -14 Q -17 -4 -8 -4 L 8 -4 Q 17 -4 17 -14 L 17 -30 L 8 -30 L 8 -18 L -8 -18 L -8 -30 Z" fill="#B9BEC5" stroke={INK} strokeWidth={4} />
        <path d="M -3 2 V 26" stroke="#FFFFFF" strokeWidth={3} />
      </g>
    </g>
  );
};
