import React from 'react';
import {EASE, pop, ramp} from '../../../lib/anim';

/**
 * EMOTE — a small manga-style emotion mark that pops up beside a rider's helmet.
 * ART-V3: visors never show eyes, so a character's feeling is helmet tilt + body language, and on
 * the story beats that matter, ONE emote for about a second. Never two at once on one rider,
 * never as decoration, never a counter or a score.
 *
 * Drawn as an SVG <g> in the SAME units as the rig it sits in (the rider rigs are in cm), so it
 * scales with the character. Origin (x, y) = the point just above/beside the helmet where the mark
 * sits; `side` picks which side of the head it leans to. Pure function of `frame`.
 */
export type EmoteKind =
  | 'question' // confused, asking
  | 'exclaim' // surprise, alarm
  | 'sweat' // nervous, embarrassed
  | 'anger' // annoyed (cross-vein)
  | 'zzz' // asleep, bored
  | 'sparkle' // proud, delighted
  | 'idea' // got it
  | 'dots' // speechless, deadpan
  | 'dizzy' // shaken, overwhelmed
  | 'note'; // carefree, humming

export const EMOTE_DUR = 34;
const INK = '#161516';
const WHITE = '#F4F1EA';
const RED = '#FF3B2A';
const YELLOW = '#FFC52E';
const BLUE = '#5CC3FF';

/** A stroked shape with an ink keyline under it (reads on any background). */
const Line: React.FC<{d: string; color: string; w?: number}> = ({d, color, w = 3.2}) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 2.4} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </>
);
const Blob: React.FC<{d: string; color: string}> = ({d, color}) => <path d={d} fill={color} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />;
const Dot: React.FC<{x: number; y: number; r: number; color: string}> = ({x, y, r, color}) => <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={1.4} />;
const star = (cx: number, cy: number, r: number) => {
  const k = r * 0.28;
  return `M${cx} ${cy - r} L${cx + k} ${cy - k} L${cx + r} ${cy} L${cx + k} ${cy + k} L${cx} ${cy + r} L${cx - k} ${cy + k} L${cx - r} ${cy} L${cx - k} ${cy - k} Z`;
};

/** The marks, drawn in a ~24 × 26 box sitting ON the origin (y up = negative). */
const Mark: React.FC<{kind: EmoteKind; t: number}> = ({kind, t}) => {
  switch (kind) {
    case 'question':
      return (
        <>
          <Line d="M-5 -19 C-5 -27 6 -27 6 -19.5 C6 -14.5 0.5 -14 0.5 -8.5" color={WHITE} w={3.6} />
          <Dot x={0.5} y={-2.4} r={2.5} color={WHITE} />
        </>
      );
    case 'exclaim':
      return (
        <>
          <Blob d="M-2.8 -25 L2.8 -25 L1.5 -8.5 L-1.5 -8.5 Z" color={YELLOW} />
          <Dot x={0} y={-2.6} r={2.6} color={YELLOW} />
          <Line d="M-9 -20 L-12.5 -23" color={YELLOW} w={1.8} />
          <Line d="M9 -20 L12.5 -23" color={YELLOW} w={1.8} />
        </>
      );
    case 'sweat': {
      const dy = (t % 30) / 30; // the drop slides down and resets
      return (
        <g transform={`translate(0 ${(dy * 5).toFixed(2)})`}>
          <Blob d="M0 -24 C4.5 -17 7 -13.5 7 -9.5 A7 7 0 0 1 -7 -9.5 C-7 -13.5 -4.5 -17 0 -24 Z" color={BLUE} />
          <path d="M-3.2 -9.5 A3.4 3.4 0 0 0 -0.4 -6.4" fill="none" stroke="#FFFFFF" strokeWidth={1.4} strokeLinecap="round" opacity={0.9} />
        </g>
      );
    }
    case 'anger': {
      const k = 1 + 0.08 * Math.sin(t * 0.9);
      const arm = (r: number) => (
        <g transform={`rotate(${r} 0 -13) translate(0 -13) scale(${k.toFixed(3)}) translate(0 13)`}>
          <Line d="M-3 -24 C-3 -18 -3.5 -16.5 -9.5 -16" color={RED} w={2.8} />
        </g>
      );
      return (
        <>
          {arm(0)}
          {arm(90)}
          {arm(180)}
          {arm(270)}
        </>
      );
    }
    case 'zzz': {
      const z = (x: number, y: number, s: number, i: number) => {
        const o = 0.35 + 0.65 * Math.max(0, Math.sin((t - i * 9) * 0.13));
        return (
          <g key={i} transform={`translate(${x} ${(y - ((t * 0.12 + i * 2) % 4)).toFixed(2)}) scale(${s})`} opacity={o}>
            <Line d="M-4 -8 L4 -8 L-4 0 L4 0" color={WHITE} w={2.4} />
          </g>
        );
      };
      return (
        <>
          {z(-6, -3, 0.75, 0)}
          {z(1, -12, 1, 1)}
          {z(9, -23, 1.3, 2)}
        </>
      );
    }
    case 'sparkle': {
      const s = (i: number) => 0.75 + 0.25 * Math.sin(t * 0.35 + i * 2.1);
      return (
        <>
          <g transform={`translate(0 -14) scale(${s(0).toFixed(3)}) translate(0 14)`}>
            <Blob d={star(0, -14, 10)} color={YELLOW} />
          </g>
          <g transform={`translate(10 -25) scale(${s(1).toFixed(3)}) translate(-10 25)`}>
            <Blob d={star(10, -25, 4.5)} color={WHITE} />
          </g>
          <g transform={`translate(-9 -4) scale(${s(2).toFixed(3)}) translate(9 4)`}>
            <Blob d={star(-9, -4, 3.6)} color={WHITE} />
          </g>
        </>
      );
    }
    case 'idea': {
      const glow = 0.5 + 0.5 * Math.sin(t * 0.5);
      return (
        <>
          <circle cx={0} cy={-16} r={13} fill={YELLOW} opacity={0.18 + 0.14 * glow} />
          <Blob d="M0 -26 A8 8 0 0 1 5 -11.5 L4.4 -8.5 L-4.4 -8.5 L-5 -11.5 A8 8 0 0 1 0 -26 Z" color={YELLOW} />
          <Blob d="M-3.6 -8.5 L3.6 -8.5 L3 -3.6 L-3 -3.6 Z" color="#B9BDC4" />
          <Line d="M-13 -24 L-10 -22" color={YELLOW} w={1.8} />
          <Line d="M13 -24 L10 -22" color={YELLOW} w={1.8} />
          <Line d="M0 -33 L0 -30" color={YELLOW} w={1.8} />
        </>
      );
    }
    case 'dots':
      return (
        <>
          <Blob d="M-13 -22 A6 6 0 0 1 -7 -28 L7 -28 A6 6 0 0 1 13 -22 L13 -14 A6 6 0 0 1 7 -8 L-3 -8 L-8 -2.5 L-7 -8 A6 6 0 0 1 -13 -14 Z" color={WHITE} />
          {[-6, 0, 6].map((x, i) => (
            <circle key={i} cx={x} cy={-18} r={1.9} fill={INK} opacity={t > 5 + i * 5 ? 1 : 0} />
          ))}
        </>
      );
    case 'dizzy':
      return (
        <g transform={`rotate(${(t * 14) % 360} 0 -14)`}>
          <Line d="M0 -14 C2.5 -16.5 5 -13.5 3 -11 C0.5 -8 -5 -10 -5 -15 C-5 -21 3 -23.5 7.5 -18.5 C12 -13 8 -5 0 -4.5" color={WHITE} w={2.6} />
        </g>
      );
    case 'note':
    default:
      return (
        <g transform={`rotate(${(Math.sin(t * 0.2) * 8).toFixed(2)} 0 -12)`}>
          <Line d="M-3 -6 L-3 -24 L8 -27 L8 -10" color={WHITE} w={2.6} />
          <Dot x={-6.2} y={-5.4} r={3.6} color={WHITE} />
          <Dot x={4.8} y={-9.4} r={3.6} color={WHITE} />
        </g>
      );
  }
};

export const Emote: React.FC<{
  kind: EmoteKind;
  frame: number;
  /** frame the mark pops in */
  at?: number;
  /** how long it stays, frames (default EMOTE_DUR ≈ 1.1 s) */
  dur?: number;
  x?: number;
  y?: number;
  /** 1 = sits to the viewer's right of the anchor and leans right, -1 = left, 0 = centred */
  side?: -1 | 0 | 1;
  size?: number;
}> = ({kind, frame, at = 0, dur = EMOTE_DUR, x = 0, y = 0, side = 1, size = 1}) => {
  const t = frame - at;
  if (t < 0 || t >= dur) return null;
  const inK = pop(t, 0, 9, 220, 0.5); // overshoot pop
  const outK = ramp(t, dur - 6, dur, EASE.in);
  const k = Math.max(0, inK * (1 - outK));
  const bob = Math.sin(t * 0.22) * 0.9;
  const rise = (1 - ramp(t, 0, 7, EASE.out)) * 6 - outK * 5;
  return (
    <g transform={`translate(${(x + side * 9).toFixed(2)} ${(y + rise + bob).toFixed(2)}) rotate(${side * 12}) scale(${(k * size).toFixed(3)})`} opacity={Math.min(1, k * 1.6)}>
      <Mark kind={kind} t={t} />
    </g>
  );
};

export const EMOTE_KINDS: EmoteKind[] = ['question', 'exclaim', 'sweat', 'anger', 'zzz', 'sparkle', 'idea', 'dots', 'dizzy', 'note'];
