import React, {useId} from 'react';
import {RiderLook} from '../../characters/looks';
import {MotoTopDown} from '../../moto/MotoTopDown';
import {BikeVariant} from '../../moto/geometry';
import {svgId} from '../metrics';
import {CARD_SHADOW, E, Speckle} from './common';

/** Shared top-down (overhead) pieces for the drill diagrams. px units, panel-local. */

export type Surface = 'paved' | 'dirt';

/** A rounded practice-pad plate (SVG) filling w×h: concrete/asphalt or firm dry dirt. */
export const PadSurface: React.FC<{w: number; h: number; surface: Surface; seed?: number}> = ({w, h, surface, seed = 1}) => {
  const id = svgId(useId(), 'pad');
  const paved = surface === 'paved';
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect width={w} height={h} rx={30} />
        </clipPath>
        <radialGradient id={id + 'v'} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={paved ? 0.35 : 0.22} />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={paved ? E.asphalt : E.soil} />
        {paved ? (
          <>
            <Speckle x={0} y={0} w={w} h={h} n={520} seed={seed} colors={['#46484E', '#303237', '#4F5157']} rMin={0.8} rMax={2.2} />
            {/* expansion joints of the practice pad */}
            {[0.33, 0.66].map((fy) => (
              <line key={fy} x1={0} x2={w} y1={h * fy} y2={h * fy} stroke="#2A2B2F" strokeWidth={2} opacity={0.5} />
            ))}
          </>
        ) : (
          <>
            <Speckle x={0} y={0} w={w} h={h} n={260} seed={seed + 5} colors={[E.soilShade, E.soilLight, '#B58A5C']} rMin={1.5} rMax={4.2} />
            <Speckle x={0} y={0} w={w} h={h} n={70} seed={seed + 9} colors={['#8E8A82', '#B9B4AA', '#A29C92']} rMin={2.5} rMax={5} />
          </>
        )}
        <rect width={w} height={h} fill={`url(#${id}v)`} />
      </g>
    </g>
  );
};

/** HTML wrapper that gives the plate its card shadow. */
export const padShadow: React.CSSProperties = {borderRadius: 30, boxShadow: CARD_SHADOW};

/** Top-down bike + rider at (x, y) px, heading deg (0 = up), s px/cm. */
export const TopBike: React.FC<{x: number; y: number; heading?: number; s?: number; variant: BikeVariant; livery?: string; look: RiderLook | null; frame: number; brakeLight?: boolean}> = ({
  x,
  y,
  heading = 0,
  s = 0.8,
  variant,
  livery,
  look,
  frame,
  brakeLight,
}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading.toFixed(2)}) scale(${s})`}>
    <MotoTopDown variant={variant} livery={livery} look={look} frame={frame} brakeLight={brakeLight} headlight={false} />
  </g>
);

/** Painted line (start / stop) across a lane. */
export const PaintLine: React.FC<{x0: number; x1: number; y: number; w?: number; color?: string; dash?: string}> = ({x0, x1, y, w = 10, color = '#F2F0EA', dash}) => (
  <line x1={x0} x2={x1} y1={y} y2={y} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="butt" opacity={0.92} />
);

/** Painted stop box (dashed rectangle). */
export const StopBox: React.FC<{x: number; y: number; w: number; h: number; color?: string; k?: number}> = ({x, y, w, h, color = '#F2F0EA', k = 1}) => (
  <g opacity={k}>
    <rect x={x} y={y} width={w} height={h} fill={color} opacity={0.08} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={7} strokeDasharray="22 14" />
  </g>
);

/** Polyline path string from points. */
export const poly = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
