import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {RiderFront} from '../../components/characters';
import * as L from '../../components/characters/looks';
import {Halftone} from '../../components/fx/BrandTexture';
import {EASE, ramp} from '../../lib/anim';
import {Txt} from '../nyr27/kit/type';
import {Place} from '../ep01/scenes/common';

export type RF = React.ComponentProps<typeof RiderFront>;
export type Who = 'CAPTAIN' | 'PLAN' | 'CHAPRII' | 'CREATOR' | 'LATIF' | 'CLATIC';
const BASE: Record<Who, L.RiderLook> = {CAPTAIN: L.CAPTAIN, PLAN: L.PLAN, CHAPRII: L.CHAPRII, CREATOR: L.CREATOR, LATIF: L.LATIF, CLATIC: L.CLATIC};
export const WEAR = Object.fromEntries(Object.entries(BASE).map(([k, l]) => [k, k === 'CLATIC' ? l : L.inJersey(l)])) as Record<Who, L.RiderLook>;

/** one standing rider; `turn180` 0 = front, 1 = from behind: a quick turn on the spot */
export const Man: React.FC<{who: Who; f: number; x: number; y: number; s: number; jersey?: boolean; turn180?: number; pose?: RF['pose']; more?: Partial<RF>}> = ({who, f, x, y, s, jersey, turn180 = 0, pose = 'idle', more}) => {
  const back = turn180 >= 0.5, sx = Math.max(0.34, Math.abs(Math.cos(turn180 * Math.PI)));
  return (
    <g transform={`translate(${x.toFixed(2)} 0) scale(${sx.toFixed(4)} 1)`}>
      <Place x={0} y={y} s={s}><RiderFront look={(jersey ? WEAR : BASE)[who]} frame={f} pose={back ? 'idle' : pose} tic={false} facing={back ? 'back' : 'front'} {...more} /></Place>
    </g>
  );
};
/** the red stage of the drop */
export const Stage: React.FC<{f: number; children: React.ReactNode; dark?: boolean}> = ({f, children, dark}) => (
  <AbsoluteFill style={{background: dark ? POST.charcoal : POST.red}}>
    <Halftone color={dark ? '#2C2C2C' : POST.halftone} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <g opacity={0.13}>{[...Array(9)].map((_, i) => <path key={i} d={`M 540 900 L ${540 + 1700 * Math.cos(i * 0.698 + f * 0.004)} ${900 + 1700 * Math.sin(i * 0.698 + f * 0.004)} L ${540 + 1700 * Math.cos(i * 0.698 + 0.3 + f * 0.004)} ${900 + 1700 * Math.sin(i * 0.698 + 0.3 + f * 0.004)} Z`} fill="#FFFFFF" />)}</g>
      <rect y={1600} width={1080} height={320} fill={dark ? '#151515' : POST.halftone} /><rect y={1600} width={1080} height={8} fill={POST.ink} />
      {children}
    </svg>
  </AbsoluteFill>
);
/** a two-line label: the vendor's name and handle, or the release */
export const NamePlate: React.FC<{f: number; at: number; y?: number; t?: string; u?: string}> = ({f, at, y = 300, t = 'CLATIC', u = '@clatic_'}) => {
  const k = ramp(f, at, at + 6, EASE.out);
  if (k <= 0) return null;
  return (
    <g transform={`translate(540 ${y + 110}) scale(${(1.25 - 0.25 * k).toFixed(3)}) translate(-540 ${-(y + 110)})`} opacity={k}>
      <rect x={110} y={y - 10} width={860} height={254} rx={26} fill={POST.ink} /><rect x={110} y={y - 10} width={18} height={254} rx={9} fill={POST.red} />
      <Txt x={540} y={y + 128} t={t} size={148} maxW={790} rc="m1-name" />
      <Txt x={540} y={y + 206} t={u} size={62} face="label" fill="#FFBE32" rc="m1-handle" />
    </g>
  );
};
/** a cardboard carton, origin = middle of its bottom edge; `open` 0..1 swings the lid flaps up and out */
export const Carton: React.FC<{w: number; h: number; open?: number; label?: boolean; strap?: boolean}> = ({w, h, open = 0, label = true, strap}) => {
  const d = h * 0.24, u = w / 100, a = open * 128;
  return (
    <g stroke={POST.ink} strokeWidth={2.4 * u} strokeLinejoin="round">
      {open > 0.05 && <path d={`M ${-w * 0.46} ${-h} L ${-w * 0.4} ${-h - d} H ${w * 0.4} L ${w * 0.46} ${-h} Z`} fill="#6B4A26" />}
      {open > 0.3 && <g><path d={`M ${-w * 0.4} ${-h} C ${-w * 0.3} ${-h - d * 0.9} ${w * 0.3} ${-h - d * 0.9} ${w * 0.4} ${-h} Z`} fill="#F6F5F3" /><path d={`M ${-w * 0.11} ${-h - d * 0.62} Q 0 ${-h - d * 0.1} ${w * 0.11} ${-h - d * 0.62}`} fill="none" stroke="#D91A0B" strokeWidth={5 * u} /></g>}
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#C8975A" /><rect x={w * 0.36} y={-h} width={w * 0.14} height={h} fill="#A97B43" stroke="none" />
      <path d={`M ${-w / 2} ${-h} H ${w / 2} V 0 H ${-w / 2} Z`} fill="none" />
      {open > 0.05 ? [-1, 1].map((s) => <g key={s} transform={`translate(${s * w * 0.5} ${-h}) rotate(${s * (a - 90)})`}><path d={`M 0 0 L ${-s * d * 0.1} ${-w * 0.27} L ${s * d * 0.3} ${-w * 0.27} L ${s * d * 0.34} 0 Z`} fill="#DDB077" /></g>)
        : <path d={`M ${-w / 2} ${-h} L ${-w * 0.44} ${-h - d * 0.6} H ${w * 0.44} L ${w / 2} ${-h} Z`} fill="#DDB077" />}
      {open < 0.05 && <rect x={-w * 0.06} y={-h - d * 0.6} width={w * 0.12} height={d * 0.6 + h * 0.03} fill="#E9D3A8" strokeWidth={1.4 * u} />}
      {label && <g stroke="none"><rect x={-w * 0.33} y={-h * 0.92} width={w * 0.62} height={h * 0.3} fill={POST.ink} /><Txt x={-w * 0.02} y={-h * 0.92 + h * 0.22} t="R4GE JERSEY" size={h * 0.2} maxW={w * 0.54} rc="m1-carton" /></g>}
      {strap && [-0.28, 0.28].map((q) => <path key={q} d={`M ${w * q} ${-h - d * 0.6} V 0`} stroke="#D91A0B" strokeWidth={4.5 * u} />)}
    </g>
  );
};
