import React from 'react';
import {AMBER, AMBER_OFF, Glow, INK, LD, RIM, TAIL_OFF, TAIL_RED} from '../ink';

export type Lights = {
  head: boolean;
  brake: boolean;
  /** which indicator is lit THIS frame (already blink-gated) */
  left: boolean;
  right: boolean;
};

export type ArtProps = {
  frame: number;
  bob: number; // body vertical offset (cm, + = down)
  lights: Lights;
  rearWheel: React.ReactNode;
  frontWheel: React.ReactNode;
};

/** Small round indicator lamp (side view). */
export const Indicator: React.FC<{x: number; y: number; on: boolean; r?: number; far?: boolean; stalkTo?: [number, number]; rx?: number}> = ({
  x,
  y,
  on,
  r = 1.9,
  far,
  stalkTo,
  rx,
}) => (
  <g opacity={far && !on ? 0.85 : 1}>
    {stalkTo ? <path d={`M${stalkTo[0]} ${stalkTo[1]} L${x} ${y}`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" /> : null}
    {on ? <Glow cx={x} cy={y} r={r * 6} color={AMBER} o={0.9} /> : null}
    <ellipse cx={x} cy={y} rx={rx ?? r} ry={r} fill={on ? '#FFE07A' : far ? '#7A5420' : AMBER_OFF} stroke={INK} strokeWidth={LD} />
    {!far ? <path d={`M${x - r * 0.3} ${y - r * 0.55} L${x + r * 0.35} ${y - r * 0.55}`} stroke={RIM} strokeWidth={0.45} strokeLinecap="round" opacity={0.8} /> : null}
  </g>
);

/** Tail / brake lamp glow helper. */
export const tailFill = (brake: boolean) => (brake ? TAIL_RED : TAIL_OFF);
export const TailGlow: React.FC<{x: number; y: number; brake: boolean; r?: number}> = ({x, y, brake, r = 4}) =>
  brake ? <Glow cx={x} cy={y} r={r * 5} color={TAIL_RED} o={0.95} /> : <Glow cx={x} cy={y} r={r * 2.2} color={TAIL_RED} o={0.35} />;
