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

// ---------- the two cards ----------
const TOP = 392, H = 716;
/** Left card: a round knob on its right edge. */
const LEFT_D = `M 92 ${TOP} H 492 V 626 C 486 612 548 604 552 652 C 548 700 486 692 492 678 V ${TOP + H} H 92 a 20 20 0 0 1 -20 -20 V ${TOP + 20} a 20 20 0 0 1 20 -20 Z`;
/** Right card: its opening is square, smaller, and in another place. */
const RIGHT_D = `M 560 ${TOP} H 988 a 20 20 0 0 1 20 20 V ${TOP + H - 20} a 20 20 0 0 1 -20 20 H 560 V 932 H 596 V 876 H 560 Z`;
/** The x that must be added to the right card for the knob to touch it. */
export const TOUCH = -8;
const Card: React.FC<{d: string; id: string; tone: string; children: React.ReactNode}> = ({d, id, tone, children}) => (
  <g>
    <path d={d} transform="translate(0 8)" fill="rgba(22,21,22,0.2)" />
    <path d={d} fill="#FFFFFF" />
    <clipPath id={id}><path d={d} /></clipPath>
    <g clipPath={`url(#${id})`}><rect x={60} y={TOP} width={970} height={118} fill={INK} /><rect x={60} y={TOP + H - 20} width={970} height={20} fill={tone} /></g>
    <path d={d} fill="none" {...S} strokeWidth={6} />
    {children}
  </g>
);
export const ListCard: React.FC = () => (
  <Card d={LEFT_D} id="ch-lc" tone={C4.red}>
    <T x={98} y={440} t="KOLKATA POLICE LIST," size={32} anchor="start" fill="#FFFFFF" maxW={376} rc="ch-a0" />
    <T x={98} y={486} t="AUGUST 2024" size={36} anchor="start" fill="#FFFFFF" maxW={376} rc="ch-a1" />
    <T x={98} y={582} t="EARPHONE" size={48} face="head" anchor="start" maxW={370} rc="ch-a2" />
    <Earbud x={176} y={676} s={0.62} />
    <T x={98} y={790} t="SECTION 184" size={43} face="head" anchor="start" maxW={370} rc="ch-a3" />
    <path d="M 98 822 H 466" stroke="#B9B1A0" strokeWidth={4} />
    <T x={98} y={896} t="FIRST TIME:" size={36} anchor="start" fill={C4.muted} rc="ch-a4" />
    <T x={98} y={996} t="₹5,000" size={84} face="head" anchor="start" fill={C4.red} maxW={372} rc="ch-a5" />
  </Card>
);
export const WarningCard: React.FC<{rule: number; own: number; sec: number; warn: number}> = ({rule, own, sec, warn}) => (
  <Card d={RIGHT_D} id="ch-rc" tone={C4.amber}>
    <T x={590} y={440} t="SINCE" size={32} anchor="start" fill="#FFFFFF" rc="ch-b0" />
    <T x={590} y={486} t="15 AUGUST 2026" size={36} anchor="start" fill="#FFFFFF" maxW={396} rc="ch-b1" />
    {['A RULE WITH', 'NO PENALTY', 'OF ITS OWN'].map((t, i) => <T key={t} x={590} y={572 + i * 50} t={t} size={42} face="head" anchor="start" maxW={386} k={rule} rc={`ch-br${i}`} />)}
    <T x={590} y={732} t="LIKE RULE 218(2)" size={34} anchor="start" fill={C4.muted} maxW={390} k={own} rc="ch-b2" />
    <T x={590} y={790} t="SECTION 177" size={43} face="head" anchor="start" maxW={390} k={sec} rc="ch-b3" />
    <path d="M 590 822 H 984" stroke="#B9B1A0" strokeWidth={4} />
    <T x={618} y={896} t="FIRST TIME:" size={36} anchor="start" fill={C4.muted} k={warn} rc="ch-b4" />
    <T x={618} y={968} t="RECORDED" size={48} face="head" anchor="start" maxW={372} k={warn} rc="ch-b5" />
    <T x={618} y={1026} t="WARNING" size={48} face="head" anchor="start" maxW={372} k={warn} rc="ch-b6" />
  </Card>
);
/** Short strokes where the two edges meet. */
export const Clash: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${x} ${y})`} stroke={C4.red} strokeWidth={11} strokeLinecap="round">
      {[-74, -90, -106, 74, 90, 106].map((a) => {
        const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
        const r0 = 64, r1 = 64 + 40 * EASE.out(Math.min(1, k));
        return <path key={a} d={`M ${(c * r0).toFixed(1)} ${(s * r0).toFixed(1)} L ${(c * r1).toFixed(1)} ${(s * r1).toFixed(1)}`} />;
      })}
    </g>
  );
