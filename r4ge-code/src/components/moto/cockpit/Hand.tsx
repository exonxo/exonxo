import React from 'react';
import {INK} from '../ink';
import type {CockpitBike} from './types';

/** Control-side artwork, drawn for the RIGHT hand in a grip frame: x = along the bar outward, y = toward the rider,
 *  origin = middle of the grip, px at 1080 wide. The left side is the same art mirrored by the caller. */
export type HandLook = {glove: string; gloveHi: string; armour: string; armourHi: string; accent: string; sleeve: string; sleeveHi: string; panel: string; /** Captain's red tab */ tab?: string};

export const HAND_LOOKS: Record<CockpitBike, HandLook> = {
  // Latif: khaki jacket, brown gloves. Plan: oiled brown leather. Creator: sand ADV jacket. Nomad: faded blue-grey textile.
  cb350rs: {glove: '#3E3829', gloveHi: '#5A5240', armour: '#4A4334', armourHi: '#6A6048', accent: '#5E5440', sleeve: '#8A7B5A', sleeveHi: '#A39470', panel: '#5E5440'},
  classic: {glove: '#2A1B12', gloveHi: '#4A3222', armour: '#3A2618', armourHi: '#5A3A24', accent: '#5A3A24', sleeve: '#5A3A24', sleeveHi: '#7A5236', panel: '#3E281A'},
  himalayan: {glove: '#2A2A2A', gloveHi: '#46474A', armour: '#34353A', armourHi: '#55575C', accent: '#C2AD86', sleeve: '#C2AD86', sleeveHi: '#D9C8A6', panel: '#6F7074'},
  xpulse210: {glove: '#16181C', gloveHi: '#34373D', armour: '#24272C', armourHi: '#444851', accent: '#5C6E86', sleeve: '#5C6E86', sleeveHi: '#7C8EA6', panel: '#1E4FA8'},
  // Newbie: blue gloves, plain black jacket with light-grey piping
  hunter350: {glove: '#2458A6', gloveHi: '#4F86D6', armour: '#1B3F78', armourHi: '#3F6FB8', accent: '#D5D9DE', sleeve: '#1C1D21', sleeveHi: '#3A3D44', panel: '#C9CED4'},
  r15: {glove: '#212429', gloveHi: '#3B4049', armour: '#26292F', armourHi: '#3B4048', accent: '#1A429F', sleeve: '#17191D', sleeveHi: '#272A30', panel: '#1F5BFF'},
  ronin: {glove: '#212225', gloveHi: '#3D3E43', armour: '#2A2B2F', armourHi: '#404247', accent: '#35363B', sleeve: '#161618', sleeveHi: '#27282B', panel: '#232326', tab: '#E3231F'},
};

const OUT = 6; // contour
const DET = 2.6; // inner detail
const cl = (v: number) => Math.max(0, Math.min(1, v));

/** finger-on-lever progress and lever pull for a 0..1 squeeze */
export const squeezeParts = (k: number) => ({reach: cl(cl(k) / 0.25), pull: cl((cl(k) - 0.25) / 0.75)});

const PIV: [number, number] = [-128, -52];
const BLADE_Y = [-70, -78, -80, -78]; // blade centre at the four finger columns, released
const COL = [-52, -16, 20, 53];

/** Lever blade + perch, clamp and (front-brake side) the fluid reservoir with its hose. */
export const LeverSet: React.FC<{pull: number; brake?: boolean; metal: string; metalHi: string}> = ({pull, brake, metal, metalHi}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* blade: pivots on the perch bolt, dog-leg shape with a ball end */}
    <g transform={`rotate(${(9 * pull).toFixed(2)} ${PIV[0]} ${PIV[1]})`}>
      <path d="M-134 -58 Q-108 -66 -86 -80 Q-60 -93 -10 -94 Q60 -92 112 -82 Q124 -78 122 -69 Q119 -61 108 -63 Q50 -72 -12 -73 Q-56 -71 -80 -58 Q-104 -46 -128 -42 Z" fill={metal} stroke={INK} strokeWidth={OUT} />
      <path d="M-96 -71 Q-62 -86 -10 -87 Q56 -86 106 -76" fill="none" stroke={metalHi} strokeWidth={4} />
      <path d="M-78 -62 Q-50 -73 -10 -75 M20 -74 L36 -73" fill="none" stroke="#2A2D32" strokeWidth={DET} opacity={0.7} />
      <circle cx={114} cy={-73} r={3.4} fill={metalHi} />
    </g>
    {/* perch and bar clamp */}
    <path d="M-152 -66 Q-150 -76 -138 -76 H-120 Q-108 -74 -108 -62 L-112 -20 H-154 Z" fill="#202226" stroke={INK} strokeWidth={OUT} />
    <circle cx={PIV[0]} cy={PIV[1]} r={9} fill="#5C6168" stroke={INK} strokeWidth={3} />
    <path d={`M${PIV[0] - 4} ${PIV[1] - 2} l8 4`} stroke={INK} strokeWidth={DET} />
    <circle cx={-146} cy={-30} r={3.4} fill="#666B72" />
    {brake ? (
      <g>
        {/* master cylinder + remote-look reservoir, cap screws, sight glass, banjo hose */}
        <g transform="translate(66 -14) scale(0.8)">
          <path d="M-232 -92 Q-232 -100 -224 -100 H-172 Q-164 -100 -164 -92 L-168 -46 Q-169 -40 -176 -40 H-220 Q-227 -40 -228 -46 Z" fill="#191B1E" stroke={INK} strokeWidth={OUT + 1} />
          <path d="M-236 -112 Q-236 -118 -230 -118 H-166 Q-160 -118 -160 -112 V-100 H-236 Z" fill="#2B2E33" stroke={INK} strokeWidth={OUT} />
          <path d="M-228 -111 H-170" stroke="#6A7078" strokeWidth={4} />
          <circle cx={-227} cy={-106} r={3} fill="#8A9098" /><circle cx={-169} cy={-106} r={3} fill="#8A9098" />
          <circle cx={-198} cy={-72} r={12} fill="#8A6A2C" stroke={INK} strokeWidth={4} /><path d="M-208 -72 A10 10 0 0 1 -188 -72 Z" fill="#4B4333" />
          <path d="M-203 -77 l8 -3" stroke="#E9DDB8" strokeWidth={3} />
        </g>
      </g>
    ) : (
      <g>
        {/* clutch cable adjuster */}
        <path d="M-150 -62 L-178 -70" stroke={INK} strokeWidth={19} /><path d="M-150 -62 L-178 -70" stroke="#4A4E55" strokeWidth={10} />
        <path d="M-160 -72 l-4 14 M-168 -75 l-4 14" stroke={INK} strokeWidth={DET} />
      </g>
    )}
  </g>
);

/** Switch pod: right = kill switch + starter, left = indicator slider, horn, beam. */
export const SwitchPod: React.FC<{side: 'left' | 'right'; indicator?: boolean}> = ({side}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-176 -26 Q-176 -38 -164 -38 H-112 Q-100 -38 -98 -26 L-94 26 Q-94 40 -108 41 H-162 Q-175 41 -176 28 Z" fill="#1D1F23" stroke={INK} strokeWidth={OUT} />
    <path d="M-170 0 H-97" stroke={INK} strokeWidth={DET} />
    <path d="M-166 -31 H-110" stroke="#3B3F46" strokeWidth={3} />
    {side === 'right' ? (
      <g>
        <rect x={-158} y={-24} width={40} height={17} rx={5} fill="#7E211A" stroke={INK} strokeWidth={3} /><path d="M-146 -20 v9" stroke="#B9564C" strokeWidth={3} />
        <rect x={-158} y={9} width={40} height={20} rx={7} fill="#2C2F35" stroke={INK} strokeWidth={3} /><path d="M-144 19 a6 6 0 1 1 4 5" fill="none" stroke="#6B7078" strokeWidth={2.6} />
      </g>
    ) : (
      <g>
        <rect x={-160} y={-25} width={34} height={14} rx={5} fill="#2C2F35" stroke={INK} strokeWidth={3} />
        <circle cx={-138} cy={9} r={10} fill="#34373D" stroke={INK} strokeWidth={3} /><path d="M-146 9 h16" stroke="#6B7078" strokeWidth={2.6} />
        <circle cx={-138} cy={31} r={6} fill="#5E2A1E" stroke={INK} strokeWidth={2.6} />
      </g>
    )}
  </g>
);

/** Rubber grip with a ribbed pattern, flange and bar-end weight. */
export const Grip: React.FC<{barEnd: string}> = ({barEnd}) => (
  <g strokeLinejoin="round">
    <path d="M112 -21 H140 Q148 -20 148 -12 V12 Q148 20 140 21 H112 Z" fill={barEnd} stroke={INK} strokeWidth={OUT} />
    <path d="M118 -13 H140" stroke="#70757D" strokeWidth={3} strokeLinecap="round" />
    <rect x={-92} y={-27} width={206} height={54} rx={9} fill="#15161A" stroke={INK} strokeWidth={OUT} />
    <path d={Array.from({length: 13}, (_, i) => `M${-76 + i * 14} -21 V21`).join(' ')} stroke="#292B30" strokeWidth={4} />
    <rect x={-98} y={-33} width={13} height={66} rx={5} fill="#1E2024" stroke={INK} strokeWidth={4} />
  </g>
);

const capsule = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const p = (x: number, y: number, k: number) => `${(x + nx * k).toFixed(1)} ${(y + ny * k).toFixed(1)}`;
  return `M${p(x0, y0, w0 / 2)} L${p(x1, y1, w1 / 2)} A${w1 / 2} ${w1 / 2} 0 0 1 ${p(x1, y1, -w1 / 2)} L${p(x0, y0, -w0 / 2)} Z`;
};

/** Gloved hand + sleeve. `k` 0..1 as in CockpitProps.brakeSqueeze. */
export const Hand: React.FC<{k: number; look: HandLook}> = ({k, look: L}) => {
  const {reach, pull} = squeezeParts(k);
  const drop = (x: number) => ((x - PIV[0]) * Math.sin((9 * pull * Math.PI) / 180));
  const finger = (i: number) => {
    const x = COL[i];
    const onLever = i < 2;
    const rest = -45;
    const lev = BLADE_Y[i] + drop(x) - 4;
    const y1 = onLever ? rest + (lev - rest) * reach : rest;
    const x1 = x - (onLever ? 5 * reach : 0);
    const w = i === 3 ? 33 : 38;
    return (
      <g key={i}>
        <path d={capsule(x, 8, x1, y1, w + 2, w - 3)} fill={L.glove} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
        {/* finger armour + joint creases */}
        <path d={capsule(x, -6, x1, y1 + 5, w - 15, w - 19)} fill={L.gloveHi} />
        {onLever && reach > 0.3 ? <path d={`M${x1 - w / 2 + 7} ${(y1 + 34).toFixed(1)} q${w / 2 - 7} 6 ${w - 14} 0`} fill="none" stroke={INK} strokeWidth={DET} /> : null}
        <path d={`M${x1 - w / 2 + 6} ${y1 + 5} q${w / 2 - 6} 6 ${w - 12} 0`} fill="none" stroke={INK} strokeWidth={DET} />
      </g>
    );
  };
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* sleeve: comes in from the outside bottom corner */}
      <path d="M8 172 Q64 142 126 160 Q196 250 262 390 L300 640 H70 Q52 420 14 250 Q2 205 8 172 Z" fill={L.sleeve} stroke={INK} strokeWidth={OUT + 1} />
      <path d="M96 172 Q168 270 214 396 L236 600 H176 Q168 420 122 290 Q104 236 84 196 Z" fill={L.panel} />
      <path d="M96 172 Q168 270 214 396 L236 600" fill="none" stroke={INK} strokeWidth={DET + 1} />
      <path d="M34 226 Q60 330 78 470 M62 214 Q88 214 104 206" fill="none" stroke={L.sleeveHi} strokeWidth={5} />
      <path d="M30 262 Q74 254 118 268 M42 312 Q88 300 138 318" fill="none" stroke={INK} strokeWidth={DET + 0.6} opacity={0.8} />
      {[3, 2, 1, 0].map(finger)}
      {/* back of the hand */}
      <path d="M-76 6 Q-74 -10 -54 -8 Q-36 -14 -18 -9 Q0 -14 18 -8 Q38 -12 54 -4 Q74 -6 76 16 Q88 52 94 100 L104 138 Q60 150 20 146 L4 122 Q-32 98 -56 62 Q-76 36 -76 6 Z" fill={L.glove} stroke={INK} strokeWidth={OUT} />
      {/* thumb along the inside of the grip */}
      <path d="M-30 74 Q-70 62 -92 34 Q-104 16 -96 4 Q-84 -8 -70 6 Q-56 28 -26 40 Z" fill={L.glove} stroke={INK} strokeWidth={OUT} />
      <path d="M-86 14 Q-76 32 -56 44" fill="none" stroke={L.gloveHi} strokeWidth={6} />
      {/* hard knuckle bar, one bevel highlight */}
      <path d="M-66 14 Q-62 2 -48 4 L52 8 Q66 10 66 24 L64 38 Q62 48 50 47 L-34 42 Q-50 40 -58 30 Z" fill={L.armour} stroke={INK} strokeWidth={4} />
      <path d="M-54 12 L52 16" stroke={L.armourHi} strokeWidth={4.5} />
      <path d="M-34 6 L-30 41 M2 8 L4 44 M36 9 L36 46" stroke={INK} strokeWidth={DET} />
      <path d="M-20 54 L56 58 L62 84 L4 82 Z" fill={L.accent} stroke={INK} strokeWidth={3} />
      <path d="M-4 62 L50 65 M4 72 L54 75" stroke={INK} strokeWidth={DET} opacity={0.55} />
      <path d="M-42 58 Q-10 92 6 116 M70 40 Q78 80 86 116" fill="none" stroke={L.gloveHi} strokeWidth={2.4} strokeDasharray="7 6" />
      {/* wrist strap and gauntlet cuff */}
      <path d="M8 126 Q56 110 100 122 L122 164 Q70 146 6 176 Z" fill="#101114" stroke={INK} strokeWidth={OUT} />
      <path d="M18 134 Q60 120 96 130 L102 144 Q62 132 18 150 Z" fill={L.armour} stroke={INK} strokeWidth={3} />
      <path d="M28 138 Q58 128 88 134" fill="none" stroke={L.armourHi} strokeWidth={3.4} />
      {L.tab ? <path d="M98 128 L117 132 L124 150 L104 146 Z" fill={L.tab} stroke={INK} strokeWidth={3} /> : null}
    </g>
  );
};
