import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../../brand/tokens';
import {ramp} from '../../../lib/anim';
import {Feed, type Msg, type Sender} from '../../ep08/chat';
import type {Who9} from '../cast';
import {FrameSvg, mix, type Act, type Stander} from './common';

/** Shared pieces of the "each man's midnight" shots (Ep09 chat scene). */
export const INK = '#15161A';
export const BEAT = (30 * 60) / 116;
type More = NonNullable<React.ComponentProps<typeof Stander>['more']>;

/** His own chat message over the picture: the same bubble as in the group chat, high in the frame. */
export const Said: React.FC<{f: number; at: number; from: Sender; text: string; bottom: number}> = ({f, at, from, text, bottom}) => {
  const m: Msg[] = [{at, from, text}];
  return <FrameSvg style={{filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.75)) drop-shadow(0 14px 22px rgba(0,0,0,0.55))'}}><Feed f={f} msgs={m} top={160} bottom={bottom} /></FrameSvg>;
};

/** Night over a set: everything sinks into blue except round the lamp at (x, y). */
export const NightLight: React.FC<{x: number; y: number; r: number; warm?: string; glow?: number; dark?: string}> = ({x, y, r, warm = '#FFD79A', glow = 0.3, dark = '#39456F'}) => (
  <>
    <AbsoluteFill style={{mixBlendMode: 'multiply', background: `radial-gradient(circle ${r}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, #FFF6E4 0%, #FFE9C6 38%, #9A95A8 72%, ${dark} 100%)`}} />
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: glow, background: `radial-gradient(circle ${r * 0.62}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${warm} 0%, transparent 100%)`}} />
  </>
);

export const Glint: React.FC<{x: number; y: number; f: number; at: number; s?: number}> = ({x, y, f, at, s = 1}) => {
  const k = ramp(f, at, at + 5) * (1 - ramp(f, at + 6, at + 14)) * s;
  return k <= 0 ? null : <path d={`M ${x} ${y - 46 * k} L ${x + 9 * k} ${y - 9 * k} L ${x + 46 * k} ${y} L ${x + 9 * k} ${y + 9 * k} L ${x} ${y + 46 * k} L ${x - 9 * k} ${y + 9 * k} L ${x - 46 * k} ${y} L ${x - 9 * k} ${y - 9 * k} Z`} fill="#FFFFFF" />;
};

/** Moon and a few stars in a window opening (clip it yourself). */
export const NightSky: React.FC<{x: number; y: number; w: number; h: number; f: number; moon: [number, number]}> = ({x, y, w, h, f, moon}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#1C2C5C" /><rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill="#2C4079" />
    {[0.12, 0.3, 0.52, 0.86, 0.72, 0.2].map((a, i) => <circle key={i} cx={x + w * a} cy={y + h * (0.12 + ((i * 37) % 50) / 100)} r={3} fill="#FFFFFF" opacity={0.55 + 0.35 * Math.sin(f / 9 + i * 2)} />)}
    <circle cx={moon[0]} cy={moon[1]} r={74} fill="#DCE8FF" opacity={0.16} /><circle cx={moon[0]} cy={moon[1]} r={42} fill="#F4F6EE" /><circle cx={moon[0] - 12} cy={moon[1] - 8} r={9} fill="#D5DBDF" /><circle cx={moon[0] + 14} cy={moon[1] + 12} r={6} fill="#D5DBDF" />
  </g>
);

/** Round wall clock, just past midnight. */
export const WallClock: React.FC<{x: number; y: number; r: number; f: number}> = ({x, y, r, f}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#F3EFE4" stroke={INK} strokeWidth={r * 0.14} />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M 0 ${-r * 0.84} V ${-r * 0.7}`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={r * 0.06} />)}
    <path d={`M 0 ${r * 0.1} V ${-r * 0.46}`} transform="rotate(3)" stroke={INK} strokeWidth={r * 0.12} strokeLinecap="round" />
    <path d={`M 0 ${r * 0.12} V ${-r * 0.7}`} transform="rotate(26)" stroke={INK} strokeWidth={r * 0.08} strokeLinecap="round" />
    <path d={`M 0 ${r * 0.2} V ${-r * 0.74}`} transform={`rotate(${Math.floor(f / 30) * 6 + 200})`} stroke={COLORS.red} strokeWidth={r * 0.045} />
    <circle r={r * 0.07} fill={INK} />
  </g>
);

const SHOULDER: Partial<Record<Who9, number>> = {CHAPRII: -125, CREATOR: -140, LATIF: -139};
/** Bouncing on the 116 BPM beat with both arms in the air: OPEN hands always (a raised fist is the group's STOP). */
export const dance = (who: Who9, l: number, phase = 0): {a: Act; more: More; dy: number} => {
  const p = ((l + phase) / BEAT) * Math.PI;
  const hop = Math.abs(Math.sin(p)), side = Math.sin(p);
  const y = SHOULDER[who] ?? -138;
  return {
    dy: -11 * hop,
    a: {pose: 'idle', tilt: 9 * side, turn: 0.3 * side, pitch: -0.12 + 0.2 * (1 - hop), tic: false, mood: 'happy'},
    more: {
      sway: {hip: 5 * side, crouch: 5 * (1 - hop), lean: 4 * side},
      reach: {
        a: {to: [-41 + 8 * side, y - 36 - 5 * side], k: 1, hand: 'open', habs: 172 + 20 * side, z: 2},
        b: {to: [41 + 8 * side, y - 36 + 5 * side], k: 1, hand: 'open', habs: 188 + 20 * side, z: 2},
      },
    },
  };
};
export const lerpPt = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
