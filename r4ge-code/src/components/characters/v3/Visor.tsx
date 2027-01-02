import React from 'react';
import {RiderLook} from '../looks';
import {RIM} from '../parts/ink';

/**
 * ART-V3 visor glass. Visors are ALWAYS opaque (client rule: no eyes, brows or spectacles are ever
 * visible), so the glass carries the life instead: a sky / horizon reflection that slides with the
 * helmet's turn and nod, a sun glint, slow clouds, and for the iridescent visor a colour sweep.
 *
 * Draws in a local box centred on the visor (x ±w, y ±h, y down). The CALLER clips it to the
 * aperture shape. Shared: any view that shows a visor face-on or 3/4 can reuse it.
 */
export type VisorKind = 'dark' | 'black' | 'clear-smoke' | 'iridescent';

/** Chaprii's look says `dark`, his trait detail says iridescent: traits win in V3. */
export const visorKindOf = (look: RiderLook): VisorKind => (look.traits?.detail.includes('iridescent-visor') ? 'iridescent' : look.helmet.visor);

const PAL: Record<VisorKind, {a: string; b: string; c: string; sky: string; skyOp: number; haze: string; ground: string; hills: string}> = {
  dark: {a: '#2C3646', b: '#0D1016', c: '#05060A', sky: '#3F7ED4', skyOp: 0.62, haze: '#CFE4FA', ground: '#0A0B0E', hills: '#0E1A2C'},
  // a blacked-out visor: only a grey sheen (merch promo, Clatic)
  black: {a: '#26282C', b: '#0B0C0E', c: '#040405', sky: '#8A9099', skyOp: 0.3, haze: '#C9CDD3', ground: '#050506', hills: '#0D0E10'},
  'clear-smoke': {a: '#7C8896', b: '#4A5562', c: '#2C343F', sky: '#BBD8F4', skyOp: 0.6, haze: '#F2F8FF', ground: '#232A33', hills: '#36424F'},
  iridescent: {a: '#1F5BFF', b: '#7A3BFF', c: '#FF4FD0', sky: '#FFFFFF', skyOp: 0.2, haze: '#FFFFFF', ground: '#1A1040', hills: '#2A1A6A'},
};

export const VisorGlass: React.FC<{
  kind: VisorKind;
  /** unique id prefix for the gradients */
  uid: string;
  frame: number;
  /** helmet turn −1…1 and nod −1…1 (+ = down): the reflection slides against them */
  turn?: number;
  pitch?: number;
  /** 0…1 extra flash (after a visor flick) */
  pulse?: number;
  w?: number;
  h?: number;
}> = ({kind, uid, frame, turn = 0, pitch = 0, pulse = 0, w = 13.4, h = 8.4}) => {
  const p = PAL[kind];
  const hY = 1.3 - pitch * 2.6;
  const drift = Math.sin(frame / 61) * 0.6;
  const sx = -turn * 5.4 + drift;
  const horizon = `M ${-w} ${hY + 1.5} Q 0 ${hY - 1.7} ${w} ${hY + 1.5}`;
  const span = 2 * w + 10;
  const cloud = (k: number) => ((((frame * 0.035 + k) % span) + span) % span) - w - 5;
  // iridescent: the whole gradient slides, one bright band sweeps across every ~3 s
  const sweep = ((((frame + 20) % 96) + 96) % 96) / 96;
  const bandX = -w - 6 + sweep * (2 * w + 12);
  const slide = Math.sin(frame / 37) * 0.18 + turn * 0.2;
  return (
    <g stroke="none">
      <defs>
        <linearGradient id={`${uid}-vg`} x1={kind === 'iridescent' ? -0.15 + slide : 0} y1="0" x2={kind === 'iridescent' ? 1.05 + slide : 1} y2="1">
          <stop offset="0%" stopColor={p.a} />
          <stop offset={kind === 'iridescent' ? '52%' : '58%'} stopColor={p.b} />
          <stop offset="100%" stopColor={p.c} />
        </linearGradient>
        <linearGradient id={`${uid}-vs`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky} stopOpacity={0.05} />
          <stop offset="100%" stopColor={p.sky} stopOpacity={p.skyOp} />
        </linearGradient>
        <linearGradient id={`${uid}-vd`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={kind === 'iridescent' ? 0.38 : 0.5} />
        </linearGradient>
      </defs>
      <rect x={-w} y={-h} width={2 * w} height={2 * h} fill={`url(#${uid}-vg)`} />
      {/* sky, brightest at the horizon */}
      <path d={`M ${-w} ${-h} L ${w} ${-h} L ${w} ${hY + 1.5} Q 0 ${hY - 1.7} ${-w} ${hY + 1.5} Z`} fill={`url(#${uid}-vs)`} />
      {/* slow clouds */}
      {kind !== 'iridescent' && (
        <g opacity={kind === 'dark' ? 0.26 : 0.4}>
          <ellipse cx={cloud(3) + sx * 0.5} cy={hY - 4.6} rx={3.4} ry={0.95} fill="#FFFFFF" />
          <ellipse cx={cloud(17) + sx * 0.5} cy={hY - 6.4} rx={2.4} ry={0.7} fill="#FFFFFF" />
        </g>
      )}
      {/* ground below the horizon, far hills, the road running to the vanishing point */}
      <path d={`M ${-w} ${hY + 1.5} Q 0 ${hY - 1.7} ${w} ${hY + 1.5} L ${w} ${h} L ${-w} ${h} Z`} fill={p.ground} opacity={kind === 'iridescent' ? 0.32 : 0.72} />
      <path
        d={`M ${-w} ${hY + 1.5} L ${-w} ${hY + 0.2} C ${-8 + sx} ${hY - 2.2} ${-5 + sx} ${hY - 0.4} ${-2 + sx} ${hY - 1.5} C ${1 + sx} ${hY - 2.6} ${4 + sx} ${hY - 0.6} ${7 + sx} ${hY - 1.4} C ${10 + sx} ${hY - 2} ${12 + sx} ${hY - 0.2} ${w} ${hY + 0.6} L ${w} ${hY + 1.5} Q 0 ${hY - 1.7} ${-w} ${hY + 1.5} Z`}
        fill={p.hills}
        opacity={kind === 'iridescent' ? 0.35 : 0.8}
      />
      <path d={`M ${sx * 1.4 - 0.35} ${hY - 0.1} L ${sx * 1.4 + 0.35} ${hY - 0.1} L ${sx * 0.6 + 4.4} ${h} L ${sx * 0.6 - 4.4} ${h} Z`} fill="#FFFFFF" opacity={kind === 'clear-smoke' ? 0.14 : 0.09} />
      <path d={horizon} fill="none" stroke={p.haze} strokeWidth={0.55} opacity={kind === 'iridescent' ? 0.45 : 0.7} />
      {/* iridescent colour sweep */}
      {kind === 'iridescent' && (
        <g>
          <path d={`M ${bandX} ${-h} L ${bandX + 4.6} ${-h} L ${bandX - 0.4} ${h} L ${bandX - 5} ${h} Z`} fill="#8FF0FF" opacity={0.42 + 0.4 * pulse} />
          <path d={`M ${bandX + 6} ${-h} L ${bandX + 7.4} ${-h} L ${bandX + 2.4} ${h} L ${bandX + 1} ${h} Z`} fill="#FFFFFF" opacity={0.3 + 0.5 * pulse} />
          <path d={`M ${-w} ${hY + 1.5} Q 0 ${hY - 1.7} ${w} ${hY + 1.5} L ${w} ${h} L ${-w} ${h} Z`} fill="#FF4FD0" opacity={0.16} />
        </g>
      )}
      {/* hard light streaks: they slide against the head turn */}
      <g transform={`translate(${-turn * 2.6 + drift * 0.6} 0)`}>
        <path d="M 3.2 -9.4 L 6.8 -9.4 L 2.2 6.6 L -1.4 6.6 Z" fill={RIM} opacity={kind === 'clear-smoke' ? 0.5 : 0.42} />
        <path d="M 8.2 -9.4 L 9.5 -9.4 L 4.9 6.6 L 3.6 6.6 Z" fill={RIM} opacity={0.3} />
      </g>
      {/* sun glint */}
      <g transform={`translate(${7.2 - turn * 6.4} ${-4.4 - pitch * 1.4})`} opacity={0.95}>
        <circle r={2.1} fill="#FFFFFF" opacity={0.16 + 0.3 * pulse} />
        <path d="M 0 -1.9 L 0.42 -0.42 L 1.9 0 L 0.42 0.42 L 0 1.9 L -0.42 0.42 L -1.9 0 L -0.42 -0.42 Z" fill="#FFFFFF" />
      </g>
      <rect x={-w} y={-h} width={2 * w} height={2 * h} fill={`url(#${uid}-vd)`} />
      {pulse > 0 && <rect x={-w} y={-h} width={2 * w} height={2 * h} fill="#FFFFFF" opacity={0.22 * pulse} />}
    </g>
  );
};
