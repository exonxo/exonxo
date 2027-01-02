import React from 'react';
import {C4, T} from '../../../../components/edu4/kit';
import {FONTS} from '../../../../brand/tokens';
import {EASE, ramp} from '../../../../lib/anim';
import {CLASS} from '../classes';
import {Earbud} from './Things';

/** Ep12: the illustrated challan on its clipboard, the pen that fills it in, and the two cards that do not fit. Plainly a drawing: no emblem, no seal, no form number. */
const INK = C4.ink;
const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** A ballpoint; its tip is the origin, the body goes up to the right. */
export const Pen: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(38 + rot).toFixed(2)})`} {...S} strokeWidth={5}>
    <path d="M 0 0 L -11 -34 H 11 Z" fill="#C9CED5" />
    <path d="M -11 -34 L -15 -92 H 15 L 11 -34 Z" fill="#33373F" />
    <path d="M -8 -48 H 8 M -9 -60 H 9 M -10 -72 H 10" strokeWidth={3} stroke="#6B727D" />
    <rect x={-15} y={-262} width={30} height={170} rx={6} fill={C4.red} />
    <path d="M -7 -250 V -104" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
    <rect x={-8} y={-284} width={16} height={24} rx={5} fill="#33373F" />
    <path d="M 15 -254 H 25 V -172" fill="none" strokeWidth={7} />
  </g>
);

export type Field = {label: string; value: string; y: number; size: number; from: number; to: number; color?: string};
const PAPER = {x: 160, y: 404, w: 760, h: 872};
export const SLIP_X = 208;
/** Text that is written from left to right, letter by letter. */
const Written: React.FC<{f: number; d: Field; rc: string}> = ({f, d, rc}) => {
  const n = Math.round(ramp(f, d.from, d.to, (t) => t) * d.value.length);
  return n <= 0 ? null : <text data-rc={rc} x={SLIP_X} y={d.y} fontSize={d.size} fill={d.color ?? INK} style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, letterSpacing: '-0.01em'}}>{d.value.slice(0, n)}</text>;
};
/** `src` 0..1: the source label; `none` 0..1: the last line, INTERCOM: NOT ON THE LIST. */
export const ChallanSlip: React.FC<{f: number; fields: Field[]; src: number; none: number}> = ({f, fields, src, none}) => (
  <g>
    <rect x={128} y={378} width={836} height={922} rx={30} fill="rgba(22,21,22,0.2)" />
    <rect x={122} y={364} width={836} height={926} rx={30} fill="#8A5F3A" {...S} strokeWidth={6} />
    <path d="M 146 392 V 1262 M 136 1274 H 944" stroke="#A87B52" strokeWidth={5} fill="none" strokeLinecap="round" />
    <rect x={PAPER.x + 6} y={PAPER.y + 7} width={PAPER.w} height={PAPER.h - 14} fill="#D9D2C2" />
    <rect x={PAPER.x} y={PAPER.y} width={PAPER.w} height={PAPER.h - 14} fill="#FFFEF8" {...S} strokeWidth={4} />
    <T x={SLIP_X} y={512} t="CHALLAN" size={58} face="head" anchor="start" rc="ch-title" />
    <T x={872} y={510} t="(ILLUSTRATION)" size={30} anchor="end" fill={C4.muted} rc="ch-ill" />
    <path d={`M ${SLIP_X} 534 H 872`} stroke={INK} strokeWidth={6} />
    {src > 0.01 ? (
      <g opacity={src}>
        <rect x={SLIP_X} y={554} width={664} height={56} rx={10} fill={INK} />
        <T x={540} y={593} t="KOLKATA POLICE LIST, AUGUST 2024" size={34} fill="#FFFFFF" maxW={636} rc="ch-src" />
      </g>
    ) : null}
    {fields.map((d, i) => (
      <g key={d.label}>
        <T x={SLIP_X} y={d.y - d.size * 0.72 - 16} t={d.label} size={30} anchor="start" fill={C4.muted} rc={`ch-l${i}`} />
        <path d={`M ${SLIP_X} ${d.y + 12 + d.size * 0.12} H 872`} stroke="#B9B1A0" strokeWidth={4} strokeDasharray="4 10" strokeLinecap="round" />
        <Written f={f} d={d} rc={`ch-v${i}`} />
      </g>
    ))}
    {none > 0.01 ? (
      <g opacity={Math.min(1, none)} transform={`translate(0 ${((1 - none) * 18).toFixed(1)})`}>
        <rect x={184} y={1100} width={712} height={136} rx={14} fill={CLASS.grey.color} {...S} strokeWidth={5} />
        <T x={SLIP_X} y={1148} t="INTERCOM:" size={34} anchor="start" fill={CLASS.grey.ink} rc="ch-ic" />
        <T x={SLIP_X} y={1210} t="NOT ON THE LIST" size={56} face="head" anchor="start" fill={CLASS.grey.ink} maxW={664} rc="ch-no" />
      </g>
    ) : null}
    {/* the clip */}
    <path d="M 440 420 L 456 366 H 624 L 640 420 Z" fill="#AEB4BC" {...S} strokeWidth={6} />
    <path d="M 462 392 H 618" stroke="#E6E9ED" strokeWidth={6} strokeLinecap="round" />
    <rect x={500} y={350} width={80} height={24} rx={11} fill="#7E848C" {...S} strokeWidth={5} />
  </g>
);

/** A note stuck to the right of the written lines, covering none of them: what has changed since the list was printed. */
const NOTE = ['A RULE WITH', 'NO PENALTY', 'OF ITS OWN:'];
export const WarningNote: React.FC<{k: number}> = ({k}) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${(880 + (1 - k) * 380).toFixed(1)} 850) rotate(${(1.6 + (1 - k) * 9).toFixed(2)})`}>
      <rect x={-119} y={-222} width={250} height={464} rx={6} fill="rgba(22,21,22,0.24)" />
      <rect x={-125} y={-230} width={250} height={464} rx={6} fill="#FFE08A" {...S} strokeWidth={5} />
      <rect x={-56} y={-252} width={112} height={42} fill="#F3EDDC" opacity={0.92} stroke={INK} strokeWidth={3} />
      <T x={-107} y={-164} t="SINCE" size={34} anchor="start" maxW={214} rc="ch-n0" />
      <T x={-107} y={-122} t="15 AUG 2026" size={36} anchor="start" maxW={214} rc="ch-n6" />
      <path d="M -107 -100 H 107" stroke={INK} strokeWidth={4} />
      {NOTE.map((t, i) => <T key={t} x={-107} y={-50 + i * 44} t={t} size={36} anchor="start" maxW={214} rc={`ch-n${i + 1}`} />)}
      <T x={-107} y={122} t="WARNING" size={48} face="head" anchor="start" fill="#B4210F" maxW={214} rc="ch-n4" />
      <T x={-107} y={176} t="FIRST" size={48} face="head" anchor="start" fill="#B4210F" maxW={214} rc="ch-n5" />
    </g>
  );
