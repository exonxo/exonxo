import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {RiderFront} from '../../characters/RiderFront';
import {PLAN, RiderLook} from '../../characters/looks';
import {Callout, Kind} from './common';

/**
 * Full-gear callouts on a STANDING rider (front view, RiderFront 'idle'): HELMET, GLOVES, JACKET,
 * PANTS, BOOTS, each a green ✓ chip on a leader line, ticking in on its own frame (`items[i].at`).
 * Chips alternate left / right of the body so leaders never cross.
 *
 * The rider is drawn here (look default PLAN) at `rider` = {x: centre px, y: ground px, s: px/cm},
 * default {540, 1250, 5.0} (helmet top ≈ y 300). Pass `art` to draw your own rider instead; then
 * anchors still come from GEAR_ANCHORS (cm, origin between the feet, idle pose) via `rider`.
 */
export type GearKey = 'helmet' | 'gloves' | 'jacket' | 'pants' | 'boots';

/** Anchor points on RiderFront (standing, idle pose), cm, origin on the ground between the feet. */
export const GEAR_ANCHORS: Record<GearKey, [number, number]> = {
  helmet: [-10, -170],
  gloves: [27, -86],
  jacket: [-11, -124],
  pants: [11, -60],
  boots: [-15, -8],
};

export type GearItem = {key: GearKey; text: string; at: number; kind?: Kind};
export const GEAR_DEFAULT: GearItem[] = [
  {key: 'helmet', text: 'HELMET', at: 10},
  {key: 'gloves', text: 'GLOVES', at: 22},
  {key: 'jacket', text: 'JACKET', at: 34},
  {key: 'pants', text: 'PANTS', at: 46},
  {key: 'boots', text: 'BOOTS', at: 58},
];

/** which side each chip sits on (body-relative) and its label y offset in cm */
const LAYOUT: Record<GearKey, {side: -1 | 1; dy: number}> = {
  helmet: {side: -1, dy: -10},
  gloves: {side: 1, dy: -6},
  jacket: {side: -1, dy: 18},
  pants: {side: 1, dy: 8},
  boots: {side: -1, dy: -12},
};

export const GearCallouts: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  items?: GearItem[];
  rider?: {x: number; y: number; s: number};
  look?: RiderLook;
  art?: React.ReactNode;
  size?: number;
  /** horizontal gap (px) from the rider centre line to the chip's attach point */
  reach?: number;
}> = ({frame: f, at = 0, exitAt, items = GEAR_DEFAULT, rider = {x: 540, y: 1250, s: 5}, look = PLAN, art, size = 40, reach = 210}) => {
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 8, EASE.in);
  if (out >= 1) return null;
  const P = (c: [number, number]): [number, number] => [rider.x + c[0] * rider.s, rider.y + c[1] * rider.s];
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      {art === undefined ? (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <ellipse cx={rider.x} cy={rider.y + 2} rx={34 * rider.s} ry={5 * rider.s} fill="rgba(0,0,0,0.2)" />
          <g transform={`translate(${rider.x} ${rider.y}) scale(${rider.s})`}>
            <RiderFront look={look} frame={f} pose="idle" />
          </g>
        </svg>
      ) : (
        art
      )}
      {items.map((it, i) => {
        const a = P(GEAR_ANCHORS[it.key]);
        const L = LAYOUT[it.key];
        const label: [number, number] = [rider.x + L.side * reach, a[1] + L.dy * rider.s];
        return <Callout key={i} frame={f} at={it.at} anchor={a} label={label} text={it.text} kind={it.kind ?? 'good'} size={size} rc={`gear-${it.key}`} side={L.side > 0 ? 'right' : 'left'} />;
      })}
    </AbsoluteFill>
  );
};
