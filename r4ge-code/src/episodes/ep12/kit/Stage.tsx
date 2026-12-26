import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Officer, type OfficerProps} from '../../../components/characters/Officer';
import {RiderFront} from '../../../components/characters/RiderFront';
import {CAP, CLASSIC_GUY, R15_GUY} from './looks';

/**
 * THE CHECKPOINT STAGE: one Kolkata street with the traffic checkpoint and the four people, for scenes argue, the end
 * of earlier, back and roast. The people stand at MARKS; `shot` is the camera. THE INTERFACE IS FIXED (three people
 * build on it); this version is a stand-in for the finished set.
 */
type RiderP = Omit<React.ComponentProps<typeof RiderFront>, 'look' | 'frame'>;
export type RiderCast = Partial<RiderP> & {x?: number; y?: number; hide?: boolean};
export type OfficerCast = Partial<Omit<OfficerProps, 'frame'>> & {x?: number; y?: number; hide?: boolean};
export type StageCast = {officer?: OfficerCast; r15?: RiderCast; classic?: RiderCast; captain?: RiderCast};
/** The stage point (1080×1920 space at zoom 1) that sits in the middle of the frame, and the zoom. {x: 540, y: 960, z: 1} = the wide shot. */
export type Shot = {x: number; y: number; z: number; rot?: number};
export const WIDE: Shot = {x: 540, y: 960, z: 1};
/** Feet positions (px) and size (px per cm) in the wide shot. The officer and R15 Guy face each other across the parked R15. */
export const MARKS = {
  officer: {x: 250, y: 1290, s: 3.3},
  r15: {x: 640, y: 1290, s: 3.3},
  classic: {x: 860, y: 1250, s: 3.1},
  captain: {x: 1010, y: 1250, s: 3.1},
} as const;
/** Close-ups that keep the head at about y 620 of the frame, clear of the captions. */
export const headShot = (who: keyof typeof MARKS, z = 2.6): Shot => ({x: MARKS[who].x, y: MARKS[who].y - 160 * MARKS[who].s + 340 / z, z});
export const mixShot = (a: Shot, b: Shot, k: number): Shot => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z * (b.z / a.z) ** k, rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * k});

const Who: React.FC<{m: {x: number; y: number; s: number}; c?: {x?: number; y?: number; hide?: boolean}; children: React.ReactNode}> = ({m, c, children}) =>
  c?.hide ? null : <g transform={`translate(${c?.x ?? m.x} ${c?.y ?? m.y}) scale(${m.s})`}>{children}</g>;

/** `grey` 0..1 = everything loses its colour except R15 Guy's intercom (the freeze at the end of scene 1). `children` are drawn in stage space over the cast. */
export const Stage: React.FC<{frame: number; shot?: Shot; cast?: StageCast; grey?: number; children?: React.ReactNode}> = ({frame, shot = WIDE, cast = {}, grey = 0, children}) => {
  const {officer, r15, classic, captain} = cast;
  return (
    <AbsoluteFill style={{filter: grey ? `grayscale(${grey})` : undefined}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(540 960) rotate(${shot.rot ?? 0}) scale(${shot.z}) translate(${-shot.x} ${-shot.y})`}>
          <rect x={-2000} y={-2000} width={5000} height={3100} fill="#CFE0E6" />
          <rect x={-2000} y={1090} width={5000} height={2000} fill="#8F8C86" />
          <Who m={MARKS.captain} c={captain}><RiderFront pose="idle" {...captain} look={CAP} frame={frame} /></Who>
          <Who m={MARKS.classic} c={classic}><RiderFront pose="idle" {...classic} look={CLASSIC_GUY} frame={frame} /></Who>
          <Who m={MARKS.officer} c={officer}><Officer pose="stand" {...officer} frame={frame} /></Who>
          <Who m={MARKS.r15} c={r15}><RiderFront pose="idle" {...r15} look={R15_GUY} frame={frame} /></Who>
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
